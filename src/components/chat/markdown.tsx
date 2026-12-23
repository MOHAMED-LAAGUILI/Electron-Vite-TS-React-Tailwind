import { memo, useRef } from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

const COMPONENTS: Components = {
   // Opens in the browser, and only if it is an https: link (see electron/core/security.ts).
   a: ({ children, href }) => (
      <a
         href={href}
         target="_blank"
         rel="noreferrer"
      >
         {children}
      </a>
   ),
   pre: ({ children, className: motion, node }) => {
      const code = node?.children[0];
      const className = code?.type === "element" ? code.properties.className : undefined;
      const language = Array.isArray(className) ? String(className[0]).replace("language-", "") : "";
      return (
         <CodeBlock
            className={motion}
            language={language}
         >
            {children}
         </CodeBlock>
      );
   },
   table: ({ children }) => (
      <div className="overflow-x-auto">
         <table>{children}</table>
      </div>
   ),
};

type Element = NonNullable<ExtraProps["node"]>;
type Child = Element["children"][number];

/** What has a marker, line or box of its own, which must not appear before its words. */
const BLOCKS = new Set(["blockquote", "hr", "li", "pre", "tr"]);

/** Puts every word in its own element. Words and blocks come into view once, when React adds them. */
function reveal() {
   const wrap = (node: Child): Child[] => {
      if (node.type === "element") {
         node.children = node.children.flatMap(wrap);
         if (BLOCKS.has(node.tagName))
            node.properties.className = [node.properties.className ?? [], "animate-in fade-in-0 duration-500"].flat().map(String);
      }
      if (node.type !== "text" || !node.value.trim()) return [node];
      return node.value.split(/(?<=\s)(?=\S)/).map(value => ({
         children: [{ type: "text", value }],
         properties: { className: ["animate-word-in"] },
         tagName: "span",
         type: "element",
      }));
   };
   return (tree: { children: Child[] }) => {
      tree.children = tree.children.flatMap(wrap);
   };
}

/** Text written by a model. HTML in it is shown as text, and images are left out because loading one could leak the chat. */
export const Markdown = memo(function Markdown({ animated, children }: { animated: boolean; children: string }) {
   return (
      <div className="markdown">
         <ReactMarkdown
            components={COMPONENTS}
            disallowedElements={["img"]}
            rehypePlugins={animated ? [reveal] : []}
            remarkPlugins={[remarkGfm]}
         >
            {children}
         </ReactMarkdown>
      </div>
   );
});

interface CodeBlockProps {
   children: React.ReactNode;
   className?: string;
   language: string;
}

function CodeBlock({ children, className, language }: CodeBlockProps) {
   const ref = useRef<HTMLPreElement>(null);
   return (
      <div className={cn("overflow-hidden rounded-xl panel font-sans", className)}>
         <div className="flex items-center justify-between py-1 ps-4 pe-1.5 text-xs text-muted-foreground">
            {language}
            <span className="ms-auto">
               <CopyButton getText={() => ref.current?.textContent ?? ""} />
            </span>
         </div>
         <pre
            ref={ref}
            className="overflow-x-auto px-4 pb-4 font-mono text-[0.8125rem] leading-relaxed [scrollbar-width:thin]"
         >
            {children}
         </pre>
      </div>
   );
}
