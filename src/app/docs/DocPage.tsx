import Link from "next/link";
import { DOCS, type Doc } from "@/lib/content/docs";
import { Prose } from "@/components/site/Prose";

export function DocPage({ doc }: { doc: Doc }) {
  const i = DOCS.findIndex((d) => d.slug === doc.slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];
  return (
    <article>
      <p className="eyebrow">Docs · Draft</p>
      <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.04em]">{doc.title}</h1>
      <p className="mt-4 text-[17px] text-muted">{doc.summary}</p>
      <div className="mt-10 border-t border-line pt-10">
        <Prose blocks={doc.body} />
      </div>
      <div className="mt-16 grid grid-cols-2 gap-4 border-t border-line pt-6 text-[14px]">
        <div>
          {prev && (
            <Link href={`/docs/${prev.slug}`} className="text-muted hover:text-fg">
              ← {prev.title}
            </Link>
          )}
        </div>
        <div className="text-right">
          {next && (
            <Link href={`/docs/${next.slug}`} className="text-muted hover:text-fg">
              {next.title} →
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
