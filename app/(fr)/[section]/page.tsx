import {
  More,
  sectionMeta,
  allSections,
  type DetailProps,
} from "@/components/More";
export const dynamicParams = false;
export function generateStaticParams() {
  return allSections();
}
export function generateMetadata(props: DetailProps) {
  return sectionMeta("fr", props);
}
export default function Page(props: DetailProps) {
  return <More lang="fr" {...props} />;
}
