import type { Rich } from "@/data/services";

const linkCls = "font-semibold text-olive underline decoration-sunflower decoration-2 underline-offset-4 hover:text-charcoal";

/**
 * Renders a `Rich` paragraph: plain text, or text with inline internal links. Links are plain
 * anchors: every page is static, and a full load means no hidden copy of the previous page
 * (with duplicate ids and animations) is kept in the DOM.
 */
export function RichText({ value }: { value: Rich }) {
  if (typeof value === "string") return <>{value}</>;
  return (
    <>
      {value.map((part, i) =>
        typeof part === "string" ? <span key={i}>{part}</span> : <a key={i} href={part.href} className={linkCls}>{part.text}</a>,
      )}
    </>
  );
}
