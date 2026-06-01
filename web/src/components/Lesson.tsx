import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

import CodeRunner from "@/components/CodeRunner";
import GradientDescentViz from "@/components/GradientDescentViz";
import Quiz from "@/components/Quiz";

// Components available to every lesson MDX file.
const components = {
  CodeRunner,
  GradientDescentViz,
  Quiz,
  h1: (p: React.ComponentProps<"h1">) => (
    <h1 className="mb-4 mt-8 text-3xl font-bold" {...p} />
  ),
  h2: (p: React.ComponentProps<"h2">) => (
    <h2 className="mb-3 mt-8 text-2xl font-semibold" {...p} />
  ),
  h3: (p: React.ComponentProps<"h3">) => (
    <h3 className="mb-2 mt-6 text-xl font-semibold" {...p} />
  ),
  p: (p: React.ComponentProps<"p">) => (
    <p className="my-4 leading-7 text-zinc-700 dark:text-zinc-300" {...p} />
  ),
  ul: (p: React.ComponentProps<"ul">) => (
    <ul className="my-4 list-disc space-y-1 pl-6" {...p} />
  ),
  ol: (p: React.ComponentProps<"ol">) => (
    <ol className="my-4 list-decimal space-y-1 pl-6" {...p} />
  ),
  code: (p: React.ComponentProps<"code">) => (
    <code
      className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-zinc-800"
      {...p}
    />
  ),
  strong: (p: React.ComponentProps<"strong">) => (
    <strong className="font-semibold" {...p} />
  ),
};

/**
 * Server Component that compiles and renders a lesson's MDX source.
 *
 * We compile with @mdx-js/mdx directly (instead of next-mdx-remote, which is
 * unstable under Next 16 + React 19 and caused prerender failures / OOM). The
 * compiled module is executed server-side; client components such as
 * <CodeRunner/> and <Quiz/> are passed through and hydrate on the client.
 */
export default async function Lesson({ source }: { source: string }) {
  const code = String(
    await compile(source, {
      outputFormat: "function-body",
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  );

  const { default: Content } = await run(code, {
    ...runtime,
    baseUrl: import.meta.url,
  });

  return (
    <article className="mx-auto max-w-3xl">
      <Content components={components} />
    </article>
  );
}
