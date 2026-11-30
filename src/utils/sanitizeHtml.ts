import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'a', 'b', 'blockquote', 'br', 'code', 'div', 'em', 'h1', 'h2', 'h3', 'h4',
  'i', 'li', 'ol', 'p', 'pre', 'span', 'strong', 'u', 'ul',
];

const ALLOWED_ATTR = ['href'];
const ALLOWED_URI_REGEXP = /^(?:(?:https?|mailto|tel):|[/#])/i;

/** Sanitizes rich property descriptions before rendering them as HTML. */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    FORBID_ATTR: ['style'],
    FORBID_TAGS: [
      'base', 'form', 'iframe', 'img', 'link', 'meta', 'object', 'script',
      'style', 'svg', 'template',
    ],
    ALLOWED_URI_REGEXP,
  });
}
