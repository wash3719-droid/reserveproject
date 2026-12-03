import type { DocBlock } from "@/lib/content/docs";

export function Prose({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h":
            return (
              <h2 key={i} className="pt-4 text-[19px] font-medium tracking-[-0.02em]">
                {b.text}
              </h2>
            );
          case "list":
            return (
              <ul key={i} className="space-y-2.5 border-l border-line pl-5">
                {b.items?.map((it) => (
                  <li key={it} className="text-[15px] leading-relaxed text-fg-2">
                    {it}
                  </li>
                ))}
              </ul>
            );
          case "code":
            return (
              <pre key={i} className="overflow-x-auto rounded-[10px] border border-line bg-bg-2 p-4 font-mono text-[12.5px] leading-relaxed text-fg-2">
                <code>{b.text}</code>
              </pre>
            );
          case "note":
            return (
              <p key={i} className="rounded-[8px] border border-[#3b3624] bg-[#14130d] px-4 py-3 text-[13px] leading-relaxed text-[#d8cfae]">
                {b.text}
              </p>
            );
          default:
            return (
              <p key={i} className="text-[15.5px] leading-[1.7] text-fg-2">
                {b.text}
              </p>
            );
        }
      })}
    </div>
  );
}
