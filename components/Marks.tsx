export function Mark() {
  return (
    <svg
      aria-hidden="true"
      className="mark"
      viewBox="-2.5 0 64 48"
      shapeRendering="geometricPrecision"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          style={{ animationDelay: `${i * 45}ms` }}
          cx={16 + i * 4.5}
          cy="24"
          rx={12.3 - i * 0.44}
          ry="20.5"
          transform={`rotate(${29 - i * 2.7} ${16 + i * 4.5} 24)`}
        />
      ))}
    </svg>
  );
}
export function Arrow({
  angle = 0,
  size = 20,
}: {
  angle?: number;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      style={{ transform: `rotate(${angle}deg)` }}
    >
      <path d="M2.5 12H21M12.5 3.5L21 12L12.5 20.5" />
    </svg>
  );
}
export function Star() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d="M10 0V20" transform={`rotate(${30 * i} 10 10)`} />
      ))}
    </svg>
  );
}
export function Globe() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="10" cy="10" r="8" />
      <ellipse cx="10" cy="10" rx="3.8" ry="8" />
      <path d="M2 10h16" />
    </svg>
  );
}
export function Action({
  children,
  href,
  angle = 45,
}: {
  children: React.ReactNode;
  href: string;
  angle?: number;
}) {
  return (
    <a className="cta" href={href}>
      <span>
        <Arrow angle={angle} size={23} />
      </span>
      {children}
    </a>
  );
}
