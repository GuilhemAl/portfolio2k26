import { Home } from "@/components/Home";
import { meta } from "@/lib/site";
import { JsonLd, profileGraph } from "@/lib/structured-data";
export const metadata = meta("en");
export default function Page() {
  return (
    <>
      <JsonLd data={profileGraph("en")} />
      <Home lang="en" />
    </>
  );
}
