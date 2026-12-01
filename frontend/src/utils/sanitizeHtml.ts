const blockedTags = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "meta",
  "base",
  "link",
  "style",
  "svg",
  "math",
]);

const allowedAttributes = new Set(["href", "src", "alt", "title", "target", "rel"]);

function isSafeUrl(attribute: string, value: string) {
  const trimmed = value.trim();
  if (attribute === "href" && /^(mailto:|tel:)/i.test(trimmed)) return true;
  return /^(https?:\/\/|\/|#)/i.test(trimmed);
}

export function sanitizeHtml(html: string) {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") return "";

  const document = new DOMParser().parseFromString(html || "", "text/html");

  document.querySelectorAll("*").forEach((element) => {
    if (blockedTags.has(element.tagName.toLowerCase())) {
      element.remove();
      return;
    }

    Array.from(element.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      if (!allowedAttributes.has(name)) {
        element.removeAttribute(attribute.name);
        return;
      }
      if (
        (name === "href" || name === "src") &&
        !isSafeUrl(name, attribute.value)
      ) {
        element.removeAttribute(attribute.name);
      }
    });
  });

  return document.body.innerHTML;
}
