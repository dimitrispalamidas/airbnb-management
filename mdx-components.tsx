import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="editorial-h1 mt-0">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-12 font-serif text-3xl tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 font-serif text-2xl tracking-tight">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="mt-5 text-base leading-relaxed text-[var(--color-muted-foreground)]">
        {children}
      </p>
    ),
    a: ({ children, href }) => (
      <a
        href={href}
        className="text-[var(--color-foreground)] underline underline-offset-4 hover:text-[var(--color-primary)]"
      >
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="mt-5 list-disc space-y-2 pl-6 text-[var(--color-muted-foreground)]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mt-5 list-decimal space-y-2 pl-6 text-[var(--color-muted-foreground)]">
        {children}
      </ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-6 border-l-2 border-[var(--color-border)] pl-4 italic text-[var(--color-muted-foreground)]">
        {children}
      </blockquote>
    ),
    code: ({ children }) => (
      <code className="rounded bg-[var(--color-muted)] px-1.5 py-0.5 font-mono text-[0.85em]">
        {children}
      </code>
    ),
    ...components,
  };
}
