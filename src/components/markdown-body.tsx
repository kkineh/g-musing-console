import Markdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

const components: Components = {
  h1: (props) => (
    <h3
      className="mt-7 mb-3 text-heading font-semibold tracking-[-0.015em] text-text first:mt-0"
      {...props}
    />
  ),
  h2: (props) => (
    <h3
      className="mt-7 mb-3 text-heading font-semibold tracking-[-0.015em] text-text first:mt-0"
      {...props}
    />
  ),
  h3: (props) => (
    <h4
      className="mt-6 mb-2.5 text-lead font-semibold text-text first:mt-0"
      {...props}
    />
  ),
  p: (props) => <p className="mb-3.5" {...props} />,
  ul: (props) => (
    <ul className="mb-3.5 list-disc pl-5.5" {...props} />
  ),
  ol: (props) => (
    <ol className="mb-3.5 list-decimal pl-5.5" {...props} />
  ),
  li: (props) => <li className="mb-1" {...props} />,
  strong: (props) => (
    <strong className="font-semibold text-text" {...props} />
  ),
  a: (props) => (
    <a
      className="border-b border-accent-line text-accent-deep no-underline"
      {...props}
    />
  ),
  code: (props) => (
    <code
      className="rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono text-body-sm text-text"
      {...props}
    />
  ),
  pre: (props) => (
    <pre
      className="mb-4 overflow-x-auto rounded-xl border border-line bg-bg p-4 font-mono text-label leading-[1.7] text-text [&>code]:rounded-none [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-label"
      {...props}
    />
  ),
  blockquote: (props) => (
    <blockquote
      className="mb-4 rounded-xl bg-accent-soft px-5 py-4 text-body leading-[1.75]"
      {...props}
    />
  ),
  table: (props) => (
    <div className="mb-5 overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 text-body-sm" {...props} />
    </div>
  ),
  th: (props) => (
    <th
      className="bg-surface-2 px-3.5 py-2.5 text-left text-label font-semibold whitespace-nowrap text-text-2 first:rounded-tl-lg last:rounded-tr-lg"
      {...props}
    />
  ),
  td: (props) => (
    <td
      className="border-t border-line-soft px-3.5 py-2.5 break-keep text-text-2"
      {...props}
    />
  ),
  hr: () => <hr className="my-6 border-line-soft" />,
};

export function MarkdownBody({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
      components={components}
    >
      {children}
    </Markdown>
  );
}
