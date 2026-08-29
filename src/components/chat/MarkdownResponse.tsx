import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

type RehypePlugins = NonNullable<ComponentProps<typeof ReactMarkdown>["rehypePlugins"]>;

export function MarkdownResponse({
  text,
  rehypePlugins = [],
  interactive = true,
}: {
  text: string;
  rehypePlugins?: RehypePlugins;
  interactive?: boolean;
}) {
  return (
    <div className="chat-markdown min-w-0 leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, ...rehypePlugins]}
        skipHtml
        components={{
          h1: ({ children }) => (
            <h1 className="mb-2 mt-4 text-base font-semibold text-[var(--color-fg)] first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2 mt-4 text-sm font-semibold text-[var(--color-fg)] first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-1 mt-3 text-sm font-semibold text-[var(--color-fg)] first:mt-0">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[var(--color-fg)]">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-[var(--color-fg)]">{children}</em>,
          ul: ({ children }) => (
            <ul className="my-2 list-disc space-y-1 pl-5 marker:text-[var(--color-accent)]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 list-decimal space-y-1 pl-5 marker:text-[var(--color-accent)]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-2 border-[var(--color-accent)] pl-3 text-[var(--color-muted)]">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => (
            <code
              className={`${className ?? ""} rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-1 py-0.5 text-[0.9em] text-[var(--color-accent)]`}
            >
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="my-3 max-w-full overflow-x-auto rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-3 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0">
              {children}
            </pre>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              tabIndex={interactive ? undefined : -1}
              className={`text-[var(--color-accent)] underline decoration-current/50 underline-offset-2 hover:decoration-current ${interactive ? "" : "pointer-events-none"}`}
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-4 border-[var(--color-border)]" />,
          table: ({ children }) => (
            <table className="my-3 block max-w-full overflow-x-auto border-collapse text-left">
              {children}
            </table>
          ),
          th: ({ children }) => (
            <th className="border border-[var(--color-border)] px-2 py-1 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-[var(--color-border)] px-2 py-1">{children}</td>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
