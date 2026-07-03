// Featured tools — Top 30 by traffic and search popularity
export const FEATURED_TOOL_SLUGS = [
  // image
  "image-compress", "image-resize", "image-crop", "image-rotate", "image-watermark", "remove-exif",
  // pdf
  "merge-pdf", "split-pdf", "compress-pdf", "pdf-to-jpg", "jpg-to-pdf", "pdf-to-word",
  // calc
  "percentage-calculator", "loan-calculator", "mortgage-calculator", "bmi-calculator",
  // audio
  "audio-convert", "audio-trim", "audio-compress",
  // data
  "json-formatter-validator", "csv-to-json", "json-to-csv", "excel-to-csv",
  // qr
  "url-qr-code-generator", "wifi-qr-code-generator", "barcode-generator",
  // video
  "video-convert", "video-to-gif", "video-compress", "video-trim",
  // web
  "utm-builder", "meta-tag-generator", "jwt-decoder",
  // unit
  "length-converter", "weight-converter", "temperature-converter",
];

export function isFeaturedTool(slug: string): boolean {
  return FEATURED_TOOL_SLUGS.includes(slug);
}
