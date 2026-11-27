// لینک‌های خارجی را خودکار در تب جدید باز می‌کند
export const prep = (html: string) =>
  html.replace(/<a\s+(?![^>]*\btarget=)([^>]*href="https?:\/\/)/g, '<a target="_blank" rel="noopener noreferrer" $1');

export const stripTags = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");