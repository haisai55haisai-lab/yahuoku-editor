import juice from 'juice';

export function inlineCSS(html: string): string {
  try {
    return juice(html, {
      removeStyleTags: true,
      preserveMediaQueries: false,
      preserveFontFaces: false,
    });
  } catch (error) {
    console.error('CSS inline conversion failed:', error);
    return html;
  }
}

export function minifyHTML(html: string): string {
  return html
    .replace(/\n\s*\n/g, '\n') // Remove multiple blank lines
    .replace(/>\s+</g, '><') // Remove whitespace between tags
    .replace(/\s{2,}/g, ' ') // Replace multiple spaces with single space
    .trim();
}
