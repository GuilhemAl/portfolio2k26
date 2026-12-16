import {
  Project,
  projectMeta,
  allProjects,
  type ProjectProps,
} from "@/components/Project";
export const dynamicParams = false;
export function generateStaticParams() {
  return allProjects();
}
export function generateMetadata(props: ProjectProps) {
  return projectMeta("en", props);
}
export default function Page(props: ProjectProps) {
  return <Project lang="en" {...props} />;
}
