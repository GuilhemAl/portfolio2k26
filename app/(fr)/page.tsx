import { Home } from "@/components/Home";
import { meta } from "@/lib/site";
import { JsonLd, profileGraph } from "@/lib/structured-data";
export const metadata = meta("fr");
export default function Page() {
  return (
    <>
      <JsonLd data={profileGraph("fr")} />
      <Home lang="fr" />
    </>
  );
}
