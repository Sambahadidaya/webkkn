import xss from 'xss';

const SANITIZE_OPTIONS = {
  whiteList: {
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    p: [],
    br: [],
    hr: [],
    strong: [],
    b: [],
    em: [],
    i: [],
    u: [],
    s: [],
    blockquote: [],
    ul: [],
    ol: [],
    li: [],
    code: [],
    pre: [],
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title'],
    table: [],
    thead: [],
    tbody: [],
    tr: [],
    th: [],
    td: [],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'iframe', 'object', 'embed'],
};

/**
 * Membersihkan konten Markdown/HTML dari potensi payload XSS sebelum disimpan ke database.
 * @param {string} rawContent
 * @returns {string}
 */
export function sanitizeContent(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') return '';
  return xss(rawContent, SANITIZE_OPTIONS).trim();
}

/**
 * Membersihkan teks polos (menghapus seluruh tag HTML).
 * @param {string} rawText
 * @returns {string}
 */
export function sanitizePlainText(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  return xss(rawText, { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] }).trim();
}
