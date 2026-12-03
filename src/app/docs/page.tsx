import type { Metadata } from "next";
import { DOCS } from "@/lib/content/docs";
import { DocPage } from "./DocPage";

export const metadata: Metadata = { title: "Documentation", description: "Draft documentation for the Reserve liquidity marketplace." };

export default function DocsIndex() {
  return <DocPage doc={DOCS[0]} />;
}
