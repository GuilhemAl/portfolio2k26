// Small WebGL2 helpers shared by the light scenes. No library.

export type Uniforms = Record<string, WebGLUniformLocation | null>;
export type Frame = {
  width: number;
  height: number;
  elapsed: number;
  delta: number;
};

/** The scenes run only when the page was opened with motion allowed. */
export const scenesAllowed = () =>
  document.documentElement.classList.contains("scenes");

/** A scene could not start: the page goes back to its still composition. */
export const withoutScenes = () =>
  document.documentElement.classList.remove("scenes");

export function createProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
) {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || "shader");
    }
    return shader;
  };
  const program = gl.createProgram();
  if (!program) throw new Error("program");
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "program");
  }
  const uniforms: Uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name.replace(/\[0\]$/, "");
    if (name) uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

export function loadTexture(
  gl: WebGL2RenderingContext,
  url: string,
  { mipmaps = false } = {},
) {
  return new Promise<{ texture: WebGLTexture; aspect: number; width: number }>(
    (resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        const texture = gl.createTexture();
        if (!texture) return reject(new Error("texture"));
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(
          gl.TEXTURE_2D,
          gl.TEXTURE_MIN_FILTER,
          mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
        );
        resolve({
          texture,
          aspect: image.naturalWidth / image.naturalHeight,
          width: image.naturalWidth,
        });
      };
      image.onerror = () => reject(new Error("image"));
      image.src = url;
    },
  );
}

// A fast display asks for more frames than moving light needs: at 120 Hz and
// above the scenes draw one frame in two or three, evenly, and nobody can tell.
const gaps: number[] = [];
let beat = 0;
let hold = 0;

/**
 * Call on every animation frame with its timestamp. Returns how long a scene
 * should let pass between two drawn frames: nothing on an ordinary display.
 */
export function pace(now: number) {
  // Several scenes may share a frame: it counts once.
  if (now === beat) return hold;
  const gap = now - beat;
  beat = now;
  if (gap > 2 && gap < 40) {
    gaps.push(gap);
    if (gaps.length === 24) {
      // A dropped frame makes a gap longer, never shorter: read the short ones.
      gaps.sort((a, b) => a - b);
      const period = gaps[5];
      const stride = Math.max(1, Math.round(1000 / period / 75));
      hold = stride > 1 ? period * (stride - 0.5) : 0;
      gaps.length = 0;
    }
  }
  return hold;
}

/**
 * Keeps a canvas sized to its box and runs `draw` only while it is on screen.
 * Paused, the scene holds its frame and redraws once each time it is woken,
 * so a chapter that follows the scroll keeps following it.
 */
export function runScene(
  canvas: HTMLCanvasElement,
  {
    resize,
    draw,
    lost,
    maxPixels = 2_400_000,
  }: {
    resize?: (width: number, height: number) => void;
    draw: (frame: Frame) => void;
    lost?: () => void;
    maxPixels?: number;
  },
) {
  const still = () => document.documentElement.classList.contains("still");
  let visible = false;
  let gone = false;
  let frame = 0;
  let last = 0;
  let drawn = -1e9;
  let elapsed = 0;
  let width = 0;
  let height = 0;

  function fit() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    if (!width || !height) return;
    const scale = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(maxPixels / (width * height)),
    );
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    resize?.(width, height);
  }

  function tick(now: number) {
    frame = 0;
    if (gone) return;
    if (now - drawn < pace(now)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    drawn = now;
    // A slow frame does not make the light jump: time slows down with it.
    const delta = Math.min(last ? now - last : 16, 50);
    last = now;
    elapsed += delta;
    draw({ width, height, elapsed, delta });
    if (visible && !still() && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (!frame && !gone && visible && width && height) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  // A phone may take the graphics context back: the still image returns.
  function release(event: Event) {
    event.preventDefault();
    gone = true;
    cancelAnimationFrame(frame);
    lost?.();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  const sizes = new ResizeObserver(() => {
    fit();
    wake();
  });
  // The pause control freezes time; pressing it again starts the scene where it stopped.
  const settings = new MutationObserver(wake);
  observer.observe(canvas);
  sizes.observe(canvas);
  settings.observe(document.documentElement, { attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", release);
  fit();

  return {
    wake,
    dispose() {
      gone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      settings.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", release);
    },
  };
}

export const fullscreenVertex = `#version 300 es
out vec2 vSt;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vSt = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
