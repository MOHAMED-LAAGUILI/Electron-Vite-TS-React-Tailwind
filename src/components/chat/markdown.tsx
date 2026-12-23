import { memo, useRef } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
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
   pre: ({ children, node }) => {
      const code = node?.children[0];
      const className = code?.type === "element" ? code.properties.className : undefined;
      const language = Array.isArray(className) ? String(className[0]).replace("language-", "") : "";
      return <CodeBlock language={language}>{children}</CodeBlock>;
   },
   table: ({ children }) => (
      <div className="overflow-x-auto">
         <table>{children}</table>
      </div>
   ),
};

/** Text written by a model. HTML in it is shown as text, and images are left out because loading one could leak the chat. */
export const Markdown = memo(function Markdown({ children }: { children: string }) {
   return (
      <div className="markdown">
         <ReactMarkdown
            components={COMPONENTS}
            disallowedElements={["img"]}
            remarkPlugins={[remarkGfm]}
         >
            {children}
         </ReactMarkdown>
      </div>
   );
});

function CodeBlock({ children, language }: { children: React.ReactNode; language: string }) {
   const ref = useRef<HTMLPreElement>(null);
   return (
      <div className="overflow-hidden rounded-xl panel font-sans">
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
