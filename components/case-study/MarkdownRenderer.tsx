"use client";

import { Children, isValidElement, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { Check, Copy } from "lucide-react";
import { slugifyHeading } from "@/lib/project-types";
import { MermaidDiagram } from "./MermaidDiagram";

interface MarkdownRendererProps {
  content: string;
}

const SANITIZE_SCHEMA = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "details", "summary"],
  attributes: {
    ...defaultSchema.attributes,
    details: ["open"],
    summary: [],
  },
};

function extractTextFromChildren(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }
      if (isValidElement<{ children?: ReactNode }>(child)) {
        return extractTextFromChildren(child.props.children);
      }
      return "";
    })
    .join("");
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in insecure contexts
    }
  };

  return (
    <div className="my-6 border border-[#E2E8F0] rounded-md overflow-hidden bg-[#0F172A]">
      <div className="px-4 py-2 border-b border-[#1E293B] bg-[#1E293B]/70 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
              <span className="text-[#60A5FA]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 sm:p-5 overflow-x-auto text-[13px] leading-[1.7] font-mono text-[#E2E8F0]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const usedHeadingIds = new Map<string, number>();

  const getHeadingId = (children: ReactNode): string => {
    const base = slugifyHeading(extractTextFromChildren(children));
    if (!base) return "";
    const count = usedHeadingIds.get(base) ?? 0;
    usedHeadingIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  return (
    <div className="case-study-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, SANITIZE_SCHEMA]]}
        components={{
          h2: ({ children }) => {
            const id = getHeadingId(children);
            return (
              <h2
                id={id}
                className="font-heading text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0F172A] mt-12 mb-4 pb-3 border-b border-[#E2E8F0] scroll-mt-24 first:mt-0"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = getHeadingId(children);
            return (
              <h3
                id={id}
                className="font-heading text-lg font-bold tracking-[-0.02em] text-[#0F172A] mt-8 mb-3 scroll-mt-24"
              >
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className="font-heading text-base font-semibold text-[#0F172A] mt-6 mb-2">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-[15px] text-[#334155] leading-[1.8] mb-4">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-4 space-y-2 pl-5 list-disc marker:text-[#2563EB] text-[15px] text-[#334155] leading-[1.75]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 space-y-2 pl-5 list-decimal marker:font-mono marker:text-xs marker:font-semibold marker:text-[#2563EB] text-[15px] text-[#334155] leading-[1.75]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0F172A]">{children}</strong>
          ),
          a: ({ href, children }) => {
            const isExternal =
              typeof href === "string" &&
              (href.startsWith("http://") || href.startsWith("https://"));
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-[#2563EB] hover:text-[#1D4ED8] underline underline-offset-2 decoration-[#2563EB]/40 hover:decoration-[#2563EB] font-medium transition-colors"
              >
                {children}
              </a>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-2 border-[#2563EB] bg-[#F8FAFC] px-5 py-4 rounded-r-md text-sm text-[#334155] [&>p:last-child]:mb-0">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-10 border-[#E2E8F0]" />,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto border border-[#E2E8F0] rounded-md">
              <table className="w-full text-left border-collapse text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#E2E8F0] bg-[#FFFFFF]">
              {children}
            </tbody>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F172A] whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-[13.5px] text-[#334155] align-top leading-relaxed">
              {children}
            </td>
          ),
          details: ({ children }) => (
            <details className="my-6 border border-[#E2E8F0] rounded-md bg-[#F8FAFC] overflow-hidden group">
              {children}
            </details>
          ),
          summary: ({ children }) => (
            <summary className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#0F172A] hover:text-[#2563EB] cursor-pointer select-none bg-[#FFFFFF] border-b border-transparent group-open:border-[#E2E8F0] transition-colors">
              {children}
            </summary>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const match = /language-([\w-]+)/.exec(className || "");
            const rawCode = String(children).replace(/\n$/, "");
            const isBlock = Boolean(match) || rawCode.includes("\n");

            if (!isBlock) {
              return (
                <code className="px-1.5 py-0.5 rounded bg-[#F1F5F9] border border-[#E2E8F0] font-mono text-[12.5px] text-[#0F172A]">
                  {children}
                </code>
              );
            }

            const lang = match?.[1]?.toLowerCase() ?? "text";
            if (lang === "mermaid") {
              return <MermaidDiagram chart={rawCode} />;
            }

            return <CodeBlock language={lang} code={rawCode} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
