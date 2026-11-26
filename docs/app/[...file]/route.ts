/**
 * Plain-text files for agents: /{page}.md, /llms.txt, /llms-full.txt,
 * /tokens.json, /DESIGN.md, /AGENTS.md (lib/md/site.ts).
 *
 * One catch-all route handler, prerendered at build time. Static routes win
 * over it, so /components/button is still the HTML page and
 * /components/button.md lands here. Any path not in generateStaticParams is a 404.
 */
import { guide, llmsFullTxt, llmsTxt, pages, servedFiles, tokensJson } from "@/lib/md/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return servedFiles().map((f) => ({ file: f.split("/") }));
}

const MD = "text/markdown; charset=utf-8";

async function body(file: string): Promise<[string, string] | null> {
  if (file === "llms.txt" || file === "llms-full.txt") return [file === "llms.txt" ? await llmsTxt() : await llmsFullTxt(), "text/plain; charset=utf-8"];
  if (file === "tokens.json") return [tokensJson(), "application/json; charset=utf-8"];
  if (file === "DESIGN.md" || file === "AGENTS.md") return servedFiles().includes(file) ? [guide(file), MD] : null;
  if (file.endsWith(".md")) {
    const page = (await pages()).get(`/${file.slice(0, -3)}`);
    return page ? [page.markdown, MD] : null;
  }
  return null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const { file } = await params;
  const out = await body(file.join("/"));
  if (!out) return new Response("Not found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(out[0], { headers: { "content-type": out[1] } });
}
