import sanitizeHtmlLib from "sanitize-html";

const ALLOWED_TAGS = [
  "p", "br", "strong", "b", "em", "i", "u", "span", "div",
  "ul", "ol", "li", "h1", "h2", "h3", "h4", "h5", "h6",
  "img", "a", "table", "thead", "tbody", "tr", "th", "td",
  "blockquote", "hr", "figure", "figcaption", "video", "source",
];

const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "width", "height", "title"],
  video: ["src", "controls", "width", "height"],
  source: ["src", "type"],
  span: ["class", "style"],
  div: ["class", "style"],
  p: ["class", "style"],
  table: ["class"],
  td: ["class", "colspan", "rowspan"],
  th: ["class", "colspan", "rowspan"],
};

export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRS,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtmlLib.simpleTransform("a", {
        rel: "noopener noreferrer",
      }),
    },
  });
}

export function stripTags(html: string): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, { allowedTags: [], allowedAttributes: {} }).trim();
}
