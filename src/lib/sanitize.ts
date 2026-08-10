import DOMPurify from "isomorphic-dompurify";

/**
 * StaticPage.content хранит сырой HTML из WYSIWYG-редактора админки
 * (см. комментарий в prisma/schema.prisma). Даже несмотря на то, что
 * писать туда может только MODERATOR+, санитизация перед рендером —
 * стандартная defense-in-depth практика: скомпрометированный аккаунт
 * админа или баг в самом редакторе не должны превращаться в XSS для
 * каждого посетителя страницы "О компании"/"Доставка и оплата" и т.д.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "a", "br", "blockquote", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "target", "rel"],
  });
}
