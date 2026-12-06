import { PageArt, type ArtKind } from "@/components/brand/PageArt";
import { Squiggle } from "@/components/sketch/Doodles";
import { SectionHeading } from "./SectionHeading";

/** Top of every section page: the h1 with its hand-drawn mark, and an animated illustration on the right. */
export function PageHeader({
  code,
  kicker,
  title,
  mark,
  subtitle,
  art,
  action,
}: {
  code: string;
  kicker: string;
  title: string;
  mark?: string;
  subtitle?: React.ReactNode;
  art: ArtKind;
  action?: React.ReactNode;
}) {
  return (
    <header className="relative mb-12">
      <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <SectionHeading as="h1" code={code} kicker={kicker} title={title} mark={mark} subtitle={subtitle} action={action} className="!mb-0" />
        <PageArt kind={art} className="hidden w-[260px] lg:block" />
      </div>
      <Squiggle className="mt-10" />
    </header>
  );
}
