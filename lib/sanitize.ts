import sanitizeHtml from "sanitize-html";

// Allowed tags and attributes for birthday message rich text
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
];

const ALLOWED_ATTRIBUTES: sanitizeHtml.IOptions["allowedAttributes"] = {
  "*": ["class"],
};

/**
 * Sanitize HTML from Tiptap rich text editor before rendering on public pages.
 * This MUST be called server-side before sending content to the browser.
 */
export function sanitizeMessage(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
  });
}
