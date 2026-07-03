// ═══════════════════════════════════════════════════════════
// ToolConv \u5de5\u5177\u6ce8\u518c\u8868 — \u4ece 9 \u4e2a\u5b50\u7ad9\u63d0\u53d6\u7684\u5b8c\u6574\u5de5\u5177\u5143\u6570\u636e
// \u751f\u6210\u65f6\u95f4: auto-generated
// \u7ef4\u62a4: \u624b\u52a8\u66f4\u65b0\u6216\u901a\u8fc7 scripts/extract-tools.ts \u91cd\u65b0\u63d0\u53d6
// ═══════════════════════════════════════════════════════════

import { localizedPath } from "@/lib/locale";
import type { Locale } from "@/lib/locale";
import { TOOL_CONTENT } from "./tool-content";

export interface ToolIndexMeta {
  slug: string;
  subdomainSlug: string;
  category: string;
  subdomain: string;
  icon: string;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  keywords: { en: string[]; zh: string[] };

  // —— \u8f6c\u6362\u7c7b\u4e13\u5c5e\u5b57\u6bb5\uff08\u652f\u6491\u683c\u5f0f\u8f6c\u6362\u77e9\u9635\u9875 & \u4fa7\u680f\u683c\u5f0f\u652f\u6301\u5c55\u793a\uff09——
  inputFormats?: string[];   // \u5982 ["jpg","png","webp"]
  outputFormats?: string[];  // \u5982 ["pdf"]
  maxFileSize?: string;      // \u5982 "50MB"

  // —— \u5dee\u5f02\u5316\u6b63\u6587\u6765\u6e90\uff08\u6cbb thin content \u6839\u56e0\uff0c\u6bcf\u5de5\u5177\u552f\u4e00\uff09——
  intro?: { en: string; zh: string };            // 2-3 \u6bb5"\u662f\u4ec0\u4e48/\u89e3\u51b3\u4ec0\u4e48"
  howToSteps?: { en: string; zh: string }[];     // 3-5 \u6b65\u5de5\u5177\u4e13\u5c5e\u64cd\u4f5c
  useCases?: { en: string; zh: string }[];       // 3-5 \u4e2a\u771f\u5b9e\u4f7f\u7528\u573a\u666f
  faq?: { q: { en: string; zh: string }; a: { en: string; zh: string } }[]; // ≥5 \u6761\u5de5\u5177\u4e13\u5c5e QA
  features?: { en: string; zh: string }[];       // \u529f\u80fd\u70b9 bullet

  // \u2014\u2014 \u8ba1\u7b97\u5668\u4e13\u5c5e\uff1a\u516c\u5f0f\u4e0e\u63a8\u5bfc\uff08GEO G4\uff09\u2014\u2014
  formula?: {
    expression: { en: string; zh: string };   // \u516c\u5f0f\u8868\u8fbe\u5f0f
    explanation: { en: string; zh: string };  // 2-3 \u53e5\u6587\u5b57\u63a8\u5bfc
  };

  // —— \u4fe1\u4efb / E-E-A-T \u4fe1\u53f7 ——
  privacyMode?: "local" | "server";              // \u672c\u5730\u5904\u7406 vs \u4e0a\u4f20\uff0c\u76f4\u63a5\u5199\u8fdb\u6b63\u6587/FAQ
  ratingValue?: number;                          // \u771f\u5b9e\u8bc4\u5206\uff0c\u5582 SoftwareApplication.aggregateRating
  ratingCount?: number;                          // \u771f\u5b9e\u8bc4\u5206\u6570\u91cf\uff08\u65e0\u771f\u5b9e\u6570\u636e\u5219\u4e0d\u586b\uff09

  // —— \u5185\u94fe\u6cbb\u7406\uff08\u652f\u6491\u5185\u94fe\u4f53\u7cfb\uff0c\u66ff\u4ee3\u65e0\u8111 slice\uff09——
  relatedSlugs?: string[];                       // \u624b\u5de5/\u534a\u81ea\u52a8\u6307\u5b9a\u7684\u9ad8\u76f8\u5173\u5de5\u5177
  convertPairs?: string[];                       // \u5173\u8054\u7684\u8f6c\u6362\u77e9\u9635\u9875
  comparePairs?: string[];                       // \u5173\u8054\u7684\u5bf9\u6bd4\u9875
}

export const ALL_TOOLS: ToolIndexMeta[] = [
  {
    slug: "image-compress",
    subdomainSlug: "compress",
    category: "image",
    subdomain: "image",
    icon: "🗜️",
    title: { en: "Image Compressor", zh: "\u56fe\u7247\u538b\u7f29\u5668" },
    description: { en: "Compress JPG, PNG, WebP images online. Reduce file size while keeping quality. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u7ebf\u538b\u7f29 JPG\u3001PNG\u3001WebP \u56fe\u7247\uff0c\u4fdd\u6301\u753b\u8d28\u540c\u65f6\u51cf\u5c0f\u6587\u4ef6\u5927\u5c0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["compress image", "image compressor", "compress jpg", "reduce image size"], zh: ["\u538b\u7f29\u56fe\u7247", "\u56fe\u7247\u538b\u7f29", "jpg\u538b\u7f29"] },
  },
  {
    slug: "image-resize",
    subdomainSlug: "resize",
    category: "image",
    subdomain: "image",
    icon: "📐",
    title: { en: "Image Resizer", zh: "\u56fe\u7247\u8c03\u6574\u5927\u5c0f" },
    description: { en: "Resize images online to exact dimensions. Social media presets included. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u7ebf\u8c03\u6574\u56fe\u7247\u5c3a\u5bf8\uff0c\u5185\u7f6e\u793e\u4ea4\u5a92\u4f53\u9884\u8bbe\u5c3a\u5bf8\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["resize image", "image resizer", "resize photo"], zh: ["\u8c03\u6574\u56fe\u7247\u5927\u5c0f", "\u56fe\u7247\u7f29\u653e"] },
  },
  {
    slug: "image-crop",
    subdomainSlug: "crop",
    category: "image",
    subdomain: "image",
    icon: "✂️",
    title: { en: "Image Cropper", zh: "\u56fe\u7247\u88c1\u526a" },
    description: { en: "Crop images online with aspect ratio presets. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u7ebf\u88c1\u526a\u56fe\u7247\uff0c\u652f\u6301\u591a\u79cd\u6bd4\u4f8b\u9884\u8bbe\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["crop image", "image cropper", "crop photo"], zh: ["\u88c1\u526a\u56fe\u7247", "\u56fe\u7247\u88c1\u526a"] },
  },
  {
    slug: "image-rotate",
    subdomainSlug: "rotate",
    category: "image",
    subdomain: "image",
    icon: "🔄",
    title: { en: "Rotate & Flip Image", zh: "\u65cb\u8f6c\u548c\u7ffb\u8f6c\u56fe\u7247" },
    description: { en: "Rotate images 90°, 180°, 270° or flip horizontally/vertically. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u65cb\u8f6c\u56fe\u7247\u6216\u6c34\u5e73/\u5782\u76f4\u7ffb\u8f6c\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["rotate image", "flip image"], zh: ["\u65cb\u8f6c\u56fe\u7247", "\u7ffb\u8f6c\u56fe\u7247"] },
  },
  {
    slug: "image-watermark",
    subdomainSlug: "watermark",
    category: "image",
    subdomain: "image",
    icon: "💧",
    title: { en: "Image Watermark", zh: "\u56fe\u7247\u6c34\u5370" },
    description: { en: "Add text or image watermarks to protect your photos. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u6dfb\u52a0\u6587\u5b57\u6216\u56fe\u7247\u6c34\u5370\u4fdd\u62a4\u7167\u7247\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["watermark image", "add watermark"], zh: ["\u56fe\u7247\u6c34\u5370", "\u6dfb\u52a0\u6c34\u5370"] },
  },
  {
    slug: "image-color-palette",
    subdomainSlug: "color-palette",
    category: "image",
    subdomain: "image",
    icon: "🎨",
    title: { en: "Color Palette Extractor", zh: "\u8272\u5f69\u63d0\u53d6\u5668" },
    description: { en: "Extract dominant colors and generate palettes from any image. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4ece\u56fe\u7247\u4e2d\u63d0\u53d6\u4e3b\u8272\u8c03\u5e76\u751f\u6210\u8c03\u8272\u677f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["color palette", "extract colors"], zh: ["\u8272\u5f69\u63d0\u53d6", "\u8c03\u8272\u677f"] },
  },
  {
    slug: "favicon-generator",
    subdomainSlug: "favicon-generator",
    category: "image",
    subdomain: "image",
    icon: "⭐",
    title: { en: "Favicon Generator", zh: "Favicon \u751f\u6210\u5668" },
    description: { en: "Generate favicons and app icons from any image. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4ece\u4efb\u610f\u56fe\u7247\u751f\u6210\u7f51\u7ad9 Favicon \u548c\u5e94\u7528\u56fe\u6807\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["favicon generator", "favicon creator"], zh: ["Favicon \u751f\u6210"] },
  },
  {
    slug: "screenshot-beautify",
    subdomainSlug: "screenshot-beautify",
    category: "image",
    subdomain: "image",
    icon: "📸",
    title: { en: "Screenshot Beautifier", zh: "\u622a\u56fe\u7f8e\u5316" },
    description: { en: "Add beautiful backgrounds and device frames to screenshots. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a\u622a\u56fe\u6dfb\u52a0\u7cbe\u7f8e\u80cc\u666f\u548c\u8bbe\u5907\u8fb9\u6846\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["screenshot beautifier", "mockup"], zh: ["\u622a\u56fe\u7f8e\u5316"] },
  },
  {
    slug: "image-base64",
    subdomainSlug: "base64",
    category: "image",
    subdomain: "image",
    icon: "🔢",
    title: { en: "Image to Base64", zh: "\u56fe\u7247\u8f6c Base64" },
    description: { en: "Convert images to Base64 encoded strings. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06\u56fe\u7247\u8f6c\u6362\u4e3a Base64 \u7f16\u7801\u5b57\u7b26\u4e32\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["base64 image", "image to base64"], zh: ["Base64 \u56fe\u7247"] },
  },
  {
    slug: "instagram-grid",
    subdomainSlug: "instagram-grid",
    category: "image",
    subdomain: "image",
    icon: "📱",
    title: { en: "Instagram Grid Maker", zh: "Instagram \u4e5d\u5bab\u683c" },
    description: { en: "Split images into Instagram grid layout. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06\u56fe\u7247\u62c6\u5206\u4e3a Instagram \u4e5d\u5bab\u683c\u5e03\u5c40\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["instagram grid", "grid maker"], zh: ["Instagram \u4e5d\u5bab\u683c"] },
  },
  {
    slug: "image-collage",
    subdomainSlug: "collage",
    category: "image",
    subdomain: "image",
    icon: "🖼️",
    title: { en: "Image Collage Maker", zh: "\u56fe\u7247\u62fc\u8d34" },
    description: { en: "Combine multiple photos into beautiful collage layouts. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06\u591a\u5f20\u7167\u7247\u7ec4\u5408\u6210\u7cbe\u7f8e\u62fc\u8d34\u5e03\u5c40\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["collage maker", "photo collage"], zh: ["\u62fc\u8d34\u5236\u4f5c"] },
  },
  {
    slug: "remove-exif",
    subdomainSlug: "remove-exif",
    category: "image",
    subdomain: "image",
    icon: "🔒",
    title: { en: "Remove EXIF Data", zh: "\u79fb\u9664 EXIF \u6570\u636e" },
    description: { en: "Strip EXIF metadata from photos for privacy. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u79fb\u9664\u7167\u7247 EXIF \u5143\u6570\u636e\u4ee5\u4fdd\u62a4\u9690\u79c1\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["remove exif", "strip metadata"], zh: ["\u79fb\u9664 EXIF"] },
  },
  {
    slug: "svg-editor",
    subdomainSlug: "svg-editor",
    category: "image",
    subdomain: "image",
    icon: "✏️",
    title: { en: "SVG Editor", zh: "SVG \u7f16\u8f91\u5668" },
    description: { en: "Edit and optimize SVG files online. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u7ebf\u7f16\u8f91\u548c\u4f18\u5316 SVG \u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["svg editor", "edit svg"], zh: ["SVG \u7f16\u8f91\u5668"] },
  },
  {
    slug: "merge-pdf",
    subdomainSlug: "merge-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📑",
    title: { en: "Merge PDF", zh: "\u5408\u5e76 PDF" },
    description: { en: "Combine multiple PDF files into one document. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06\u591a\u4e2a PDF \u5408\u5e76\u4e3a\u4e00\u4e2a\u6587\u6863\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["merge pdf", "combine pdf"], zh: ["\u5408\u5e76 PDF"] },
  },
  {
    slug: "split-pdf",
    subdomainSlug: "split-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "✂️",
    title: { en: "Split PDF", zh: "\u62c6\u5206 PDF" },
    description: { en: "Split a PDF into multiple documents by page range. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u6309\u9875\u7801\u62c6\u5206 PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["split pdf", "divide pdf"], zh: ["\u62c6\u5206 PDF"] },
  },
  {
    slug: "organize-pdf",
    subdomainSlug: "organize-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📋",
    title: { en: "Organize PDF Pages", zh: "\u6574\u7406 PDF \u9875\u9762" },
    description: { en: "Reorder, delete, and rearrange pages in your PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u91cd\u65b0\u6392\u5e8f\u548c\u8c03\u6574 PDF \u9875\u9762\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["organize pdf", "reorder pages"], zh: ["\u6574\u7406 PDF"] },
  },
  {
    slug: "compress-pdf",
    subdomainSlug: "compress-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🗜️",
    title: { en: "Compress PDF", zh: "\u538b\u7f29 PDF" },
    description: { en: "Reduce PDF file size while maintaining quality. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u51cf\u5c0f PDF \u6587\u4ef6\u5927\u5c0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["compress pdf", "reduce pdf size"], zh: ["\u538b\u7f29 PDF"] },
  },
  {
    slug: "pdf-to-word",
    subdomainSlug: "pdf-to-word",
    category: "pdf",
    subdomain: "pdf",
    icon: "📝",
    title: { en: "PDF to Word", zh: "PDF \u8f6c Word" },
    description: { en: "Convert PDF to editable Word documents. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u8f6c\u6362\u4e3a Word \u6587\u6863\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to word", "convert pdf to docx"], zh: ["PDF \u8f6c Word"] },
  },
  {
    slug: "pdf-to-jpg",
    subdomainSlug: "pdf-to-jpg",
    category: "pdf",
    subdomain: "pdf",
    icon: "🖼️",
    title: { en: "PDF to JPG", zh: "PDF \u8f6c JPG" },
    description: { en: "Convert PDF pages to JPG images. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u9875\u9762\u8f6c\u4e3a JPG \u56fe\u7247\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to jpg"], zh: ["PDF \u8f6c JPG"] },
  },
  {
    slug: "jpg-to-pdf",
    subdomainSlug: "jpg-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📄",
    title: { en: "JPG to PDF", zh: "JPG \u8f6c PDF" },
    description: { en: "Convert JPG images to a PDF document. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 JPG \u56fe\u7247\u8f6c\u4e3a PDF \u6587\u6863\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["jpg to pdf", "image to pdf"], zh: ["JPG \u8f6c PDF"] },
  },
  {
    slug: "pdf-to-png",
    subdomainSlug: "pdf-to-png",
    category: "pdf",
    subdomain: "pdf",
    icon: "🖼️",
    title: { en: "PDF to PNG", zh: "PDF \u8f6c PNG" },
    description: { en: "Convert PDF pages to PNG images. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u9875\u9762\u8f6c\u4e3a PNG \u56fe\u7247\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to png"], zh: ["PDF \u8f6c PNG"] },
  },
  {
    slug: "pdf-to-image",
    subdomainSlug: "pdf-to-image",
    category: "pdf",
    subdomain: "pdf",
    icon: "🖼️",
    title: { en: "PDF to Image", zh: "PDF \u8f6c\u56fe\u7247" },
    description: { en: "Convert PDF pages to high-quality images. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u9875\u9762\u8f6c\u4e3a\u9ad8\u8d28\u91cf\u56fe\u7247\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to image"], zh: ["PDF \u8f6c\u56fe\u7247"] },
  },
  {
    slug: "pdf-to-text",
    subdomainSlug: "pdf-to-text",
    category: "pdf",
    subdomain: "pdf",
    icon: "📝",
    title: { en: "PDF to Text", zh: "PDF \u8f6c\u6587\u672c" },
    description: { en: "Extract text from PDF files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4ece PDF \u63d0\u53d6\u6587\u672c\u5185\u5bb9\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to text", "extract text"], zh: ["PDF \u8f6c\u6587\u672c"] },
  },
  {
    slug: "word-to-pdf",
    subdomainSlug: "word-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📄",
    title: { en: "Word to PDF", zh: "Word \u8f6c PDF" },
    description: { en: "Convert Word documents to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 Word \u6587\u6863\u8f6c\u4e3a PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["word to pdf"], zh: ["Word \u8f6c PDF"] },
  },
  {
    slug: "excel-to-pdf",
    subdomainSlug: "excel-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📊",
    title: { en: "Excel to PDF", zh: "Excel \u8f6c PDF" },
    description: { en: "Convert Excel spreadsheets to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 Excel \u8868\u683c\u8f6c\u4e3a PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["excel to pdf"], zh: ["Excel \u8f6c PDF"] },
  },
  {
    slug: "pdf-to-ppt",
    subdomainSlug: "pdf-to-ppt",
    category: "pdf",
    subdomain: "pdf",
    icon: "📊",
    title: { en: "PDF to PowerPoint", zh: "PDF \u8f6c PPT" },
    description: { en: "Convert PDF to PowerPoint presentations. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u8f6c\u4e3a PPT \u6f14\u793a\u6587\u7a3f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to ppt"], zh: ["PDF \u8f6c PPT"] },
  },
  {
    slug: "pdf-to-excel",
    subdomainSlug: "pdf-to-excel",
    category: "pdf",
    subdomain: "pdf",
    icon: "📊",
    title: { en: "PDF to Excel", zh: "PDF \u8f6c Excel" },
    description: { en: "Convert PDF tables to Excel spreadsheets. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 PDF \u8868\u683c\u8f6c\u4e3a Excel\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["pdf to excel"], zh: ["PDF \u8f6c Excel"] },
  },
  {
    slug: "edit-pdf",
    subdomainSlug: "edit-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "✏️",
    title: { en: "Edit PDF", zh: "\u7f16\u8f91 PDF" },
    description: { en: "Add text, images, and annotations to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728 PDF \u4e2d\u6dfb\u52a0\u6587\u5b57\u3001\u56fe\u7247\u548c\u6ce8\u91ca\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["edit pdf", "pdf editor"], zh: ["\u7f16\u8f91 PDF"] },
  },
  {
    slug: "watermark-pdf",
    subdomainSlug: "watermark-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "💧",
    title: { en: "Watermark PDF", zh: "PDF \u6c34\u5370" },
    description: { en: "Add watermarks to PDF documents. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a PDF \u6dfb\u52a0\u6c34\u5370\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["watermark pdf"], zh: ["PDF \u6c34\u5370"] },
  },
  {
    slug: "rotate-pdf",
    subdomainSlug: "rotate-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🔄",
    title: { en: "Rotate PDF", zh: "\u65cb\u8f6c PDF" },
    description: { en: "Rotate PDF pages by 90°, 180°, or 270°. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u65cb\u8f6c PDF \u9875\u9762\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["rotate pdf"], zh: ["\u65cb\u8f6c PDF"] },
  },
  {
    slug: "page-numbers",
    subdomainSlug: "page-numbers",
    category: "pdf",
    subdomain: "pdf",
    icon: "🔢",
    title: { en: "Add Page Numbers", zh: "\u6dfb\u52a0\u9875\u7801" },
    description: { en: "Add page numbers to PDF documents. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a PDF \u6587\u6863\u6dfb\u52a0\u9875\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["page numbers pdf"], zh: ["\u6dfb\u52a0\u9875\u7801"] },
  },
  {
    slug: "crop-pdf",
    subdomainSlug: "crop-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "✂️",
    title: { en: "Crop PDF", zh: "\u88c1\u526a PDF" },
    description: { en: "Crop PDF pages to remove unwanted margins. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u88c1\u526a PDF \u9875\u9762\u8fb9\u8ddd\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["crop pdf"], zh: ["\u88c1\u526a PDF"] },
  },
  {
    slug: "sign-pdf",
    subdomainSlug: "sign-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "✍️",
    title: { en: "Sign PDF", zh: "\u7b7e\u540d PDF" },
    description: { en: "Add your signature to PDF documents. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a PDF \u6dfb\u52a0\u7535\u5b50\u7b7e\u540d\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["sign pdf", "pdf signature"], zh: ["PDF \u7b7e\u540d"] },
  },
  {
    slug: "protect-pdf",
    subdomainSlug: "protect-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🔒",
    title: { en: "Protect PDF", zh: "\u52a0\u5bc6 PDF" },
    description: { en: "Add password protection to PDF files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a PDF \u6dfb\u52a0\u5bc6\u7801\u4fdd\u62a4\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["protect pdf", "encrypt pdf"], zh: ["\u52a0\u5bc6 PDF"] },
  },
  {
    slug: "unlock-pdf",
    subdomainSlug: "unlock-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🔓",
    title: { en: "Unlock PDF", zh: "\u89e3\u5bc6 PDF" },
    description: { en: "Remove password protection from PDF files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u79fb\u9664 PDF \u5bc6\u7801\u4fdd\u62a4\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["unlock pdf"], zh: ["\u89e3\u5bc6 PDF"] },
  },
  {
    slug: "html-to-pdf",
    subdomainSlug: "html-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🌐",
    title: { en: "HTML to PDF", zh: "HTML \u8f6c PDF" },
    description: { en: "Convert HTML web pages to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 HTML \u7f51\u9875\u8f6c\u4e3a PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["html to pdf"], zh: ["HTML \u8f6c PDF"] },
  },
  {
    slug: "markdown-to-pdf",
    subdomainSlug: "markdown-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📝",
    title: { en: "Markdown to PDF", zh: "Markdown \u8f6c PDF" },
    description: { en: "Convert Markdown documents to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 Markdown \u6587\u6863\u8f6c\u4e3a PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["markdown to pdf"], zh: ["Markdown \u8f6c PDF"] },
  },
  {
    slug: "heic-to-pdf",
    subdomainSlug: "heic-to-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "📷",
    title: { en: "HEIC to PDF", zh: "HEIC \u8f6c PDF" },
    description: { en: "Convert HEIC/HEIF photos to PDF. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 HEIC \u7167\u7247\u8f6c\u4e3a PDF\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["heic to pdf"], zh: ["HEIC \u8f6c PDF"] },
  },
  {
    slug: "ocr-pdf",
    subdomainSlug: "ocr-pdf",
    category: "pdf",
    subdomain: "pdf",
    icon: "🔍",
    title: { en: "OCR PDF", zh: "PDF OCR \u8bc6\u522b" },
    description: { en: "Extract text from scanned PDFs using OCR. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4f7f\u7528 OCR \u4ece\u626b\u63cf\u7248 PDF \u63d0\u53d6\u6587\u5b57\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["ocr pdf", "pdf ocr"], zh: ["PDF OCR"] },
  },
  {
    slug: "percentage-calculator",
    subdomainSlug: "percentage-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "%",
    title: { en: "Percentage Calculator", zh: "\u767e\u5206\u6bd4\u8ba1\u7b97\u5668" },
    description: { en: "Calculate percentages, percentage change, and percentage of a number. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u767e\u5206\u6bd4\u3001\u767e\u5206\u6bd4\u53d8\u5316\u548c\u6570\u503c\u7684\u767e\u5206\u6bd4\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["percentage calculator"], zh: ["\u767e\u5206\u6bd4\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "percentage-change-calculator",
    subdomainSlug: "percentage-change-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📈",
    title: { en: "Percentage Change Calculator", zh: "\u767e\u5206\u6bd4\u53d8\u5316\u8ba1\u7b97\u5668" },
    description: { en: "Calculate the percentage increase or decrease between two values. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u4e24\u4e2a\u6570\u503c\u4e4b\u95f4\u7684\u767e\u5206\u6bd4\u589e\u51cf\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["percentage change calculator"], zh: ["\u767e\u5206\u6bd4\u53d8\u5316\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "fraction-calculator",
    subdomainSlug: "fraction-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "½",
    title: { en: "Fraction Calculator", zh: "\u5206\u6570\u8ba1\u7b97\u5668" },
    description: { en: "Add, subtract, multiply, and divide fractions. Free online calculator — no sign-up required.", zh: "\u5206\u6570\u52a0\u51cf\u4e58\u9664\u8fd0\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["fraction calculator"], zh: ["\u5206\u6570\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "ratio-calculator",
    subdomainSlug: "ratio-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "⚖️",
    title: { en: "Ratio Calculator", zh: "\u6bd4\u4f8b\u8ba1\u7b97\u5668" },
    description: { en: "Simplify ratios and find equivalent ratios. Free online calculator — no sign-up required.", zh: "\u7b80\u5316\u6bd4\u4f8b\u5e76\u67e5\u627e\u7b49\u4ef7\u6bd4\u4f8b\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["ratio calculator"], zh: ["\u6bd4\u4f8b\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "average-calculator",
    subdomainSlug: "average-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📊",
    title: { en: "Average Calculator", zh: "\u5e73\u5747\u503c\u8ba1\u7b97\u5668" },
    description: { en: "Calculate the mean, median, and mode of a data set. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6570\u636e\u96c6\u7684\u5e73\u5747\u503c\u3001\u4e2d\u4f4d\u6570\u548c\u4f17\u6570\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["average calculator"], zh: ["\u5e73\u5747\u503c\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "discount-calculator",
    subdomainSlug: "discount-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🏷️",
    title: { en: "Discount Calculator", zh: "\u6298\u6263\u8ba1\u7b97\u5668" },
    description: { en: "Calculate sale prices after discounts. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6298\u6263\u540e\u7684\u4ef7\u683c\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["discount calculator"], zh: ["\u6298\u6263\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "age-calculator",
    subdomainSlug: "age-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🎂",
    title: { en: "Age Calculator", zh: "\u5e74\u9f84\u8ba1\u7b97\u5668" },
    description: { en: "Calculate your exact age in years, months, and days. Free online calculator — no sign-up required.", zh: "\u7cbe\u786e\u8ba1\u7b97\u5e74\u9f84\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["age calculator"], zh: ["\u5e74\u9f84\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "date-difference-calculator",
    subdomainSlug: "date-difference-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📅",
    title: { en: "Date Difference Calculator", zh: "\u65e5\u671f\u5dee\u8ba1\u7b97\u5668" },
    description: { en: "Calculate the number of days between two dates. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u4e24\u4e2a\u65e5\u671f\u4e4b\u95f4\u7684\u5929\u6570\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["date difference calculator"], zh: ["\u65e5\u671f\u5dee\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "add-subtract-days-calculator",
    subdomainSlug: "add-subtract-days-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📅",
    title: { en: "Add/Subtract Days Calculator", zh: "\u65e5\u671f\u52a0\u51cf\u8ba1\u7b97\u5668" },
    description: { en: "Add or subtract days from a date. Free online calculator — no sign-up required.", zh: "\u5728\u65e5\u671f\u4e0a\u52a0\u51cf\u5929\u6570\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["add subtract days calculator"], zh: ["\u65e5\u671f\u52a0\u51cf\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "business-days-calculator",
    subdomainSlug: "business-days-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "💼",
    title: { en: "Business Days Calculator", zh: "\u5de5\u4f5c\u65e5\u8ba1\u7b97\u5668" },
    description: { en: "Count working days between two dates, excluding weekends. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u4e24\u4e2a\u65e5\u671f\u4e4b\u95f4\u7684\u5de5\u4f5c\u65e5\u5929\u6570\uff08\u4e0d\u542b\u5468\u672b\uff09\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["business days calculator"], zh: ["\u5de5\u4f5c\u65e5\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "hours-calculator",
    subdomainSlug: "hours-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "⏰",
    title: { en: "Hours Calculator", zh: "\u5c0f\u65f6\u8ba1\u7b97\u5668" },
    description: { en: "Calculate hours and minutes between two times. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u4e24\u4e2a\u65f6\u95f4\u4e4b\u95f4\u7684\u5c0f\u65f6\u548c\u5206\u949f\u5dee\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["hours calculator", "time duration calculator"], zh: ["\u5c0f\u65f6\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "time-card-calculator",
    subdomainSlug: "time-card-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📋",
    title: { en: "Time Card Calculator", zh: "\u8003\u52e4\u5361\u8ba1\u7b97\u5668" },
    description: { en: "Calculate total work hours from time entries. Free online calculator — no sign-up required.", zh: "\u4ece\u8003\u52e4\u8bb0\u5f55\u8ba1\u7b97\u603b\u5de5\u65f6\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["time card calculator"], zh: ["\u8003\u52e4\u5361\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "loan-calculator",
    subdomainSlug: "loan-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🏦",
    title: { en: "Loan Calculator", zh: "\u8d37\u6b3e\u8ba1\u7b97\u5668" },
    description: { en: "Calculate monthly payments and total interest. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6708\u4f9b\u548c\u603b\u5229\u606f\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["loan calculator"], zh: ["\u8d37\u6b3e\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "mortgage-calculator",
    subdomainSlug: "mortgage-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🏠",
    title: { en: "Mortgage Calculator", zh: "\u623f\u8d37\u8ba1\u7b97\u5668" },
    description: { en: "Calculate mortgage payments and affordability. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u623f\u8d37\u6708\u4f9b\u548c\u53ef\u8d1f\u62c5\u989d\u5ea6\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["mortgage calculator"], zh: ["\u623f\u8d37\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "compound-interest-calculator",
    subdomainSlug: "compound-interest-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📈",
    title: { en: "Compound Interest Calculator", zh: "\u590d\u5229\u8ba1\u7b97\u5668" },
    description: { en: "Calculate compound interest and investment growth. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u590d\u5229\u548c\u6295\u8d44\u589e\u957f\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["compound interest calculator"], zh: ["\u590d\u5229\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "simple-interest-calculator",
    subdomainSlug: "simple-interest-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "💵",
    title: { en: "Simple Interest Calculator", zh: "\u5355\u5229\u8ba1\u7b97\u5668" },
    description: { en: "Calculate simple interest on a principal. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u5355\u5229\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["simple interest calculator"], zh: ["\u5355\u5229\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "savings-calculator",
    subdomainSlug: "savings-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🐷",
    title: { en: "Savings Calculator", zh: "\u50a8\u84c4\u8ba1\u7b97\u5668" },
    description: { en: "Calculate savings growth with regular deposits. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u50a8\u84c4\u589e\u957f\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["savings calculator"], zh: ["\u50a8\u84c4\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "investment-return-calculator",
    subdomainSlug: "investment-return-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📊",
    title: { en: "Investment Return Calculator", zh: "\u6295\u8d44\u56de\u62a5\u8ba1\u7b97\u5668" },
    description: { en: "Calculate ROI and annualized returns. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6295\u8d44\u56de\u62a5\u7387\u4e0e\u5e74\u5316\u6536\u76ca\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["investment return calculator"], zh: ["\u6295\u8d44\u56de\u62a5\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "monthly-payment-calculator",
    subdomainSlug: "monthly-payment-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "💳",
    title: { en: "Monthly Payment Calculator", zh: "\u6708\u4f9b\u8ba1\u7b97\u5668" },
    description: { en: "Estimate monthly loan payments from amount, rate, and term. Free online calculator — no sign-up required.", zh: "\u6839\u636e\u8d37\u6b3e\u91d1\u989d\u3001\u5229\u7387\u548c\u671f\u9650\u4f30\u7b97\u6708\u4f9b\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["monthly payment calculator"], zh: ["\u6708\u4f9b\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "amortization-calculator",
    subdomainSlug: "amortization-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📑",
    title: { en: "Amortization Calculator", zh: "\u644a\u9500\u8ba1\u7b97\u5668" },
    description: { en: "Generate a full amortization schedule. Free online calculator — no sign-up required.", zh: "\u751f\u6210\u644a\u9500\u8ba1\u5212\u8868\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["amortization calculator"], zh: ["\u644a\u9500\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "bmi-calculator",
    subdomainSlug: "bmi-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "⚖️",
    title: { en: "BMI Calculator", zh: "BMI \u8ba1\u7b97\u5668" },
    description: { en: "Calculate your Body Mass Index. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u8eab\u4f53\u8d28\u91cf\u6307\u6570\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["bmi calculator"], zh: ["BMI \u8ba1\u7b97\u5668"] },
  },
  {
    slug: "bmr-calculator",
    subdomainSlug: "bmr-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🔥",
    title: { en: "BMR Calculator", zh: "\u57fa\u7840\u4ee3\u8c22\u8ba1\u7b97\u5668" },
    description: { en: "Calculate your Basal Metabolic Rate. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u57fa\u7840\u4ee3\u8c22\u7387\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["bmr calculator"], zh: ["\u57fa\u7840\u4ee3\u8c22\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "tdee-calculator",
    subdomainSlug: "tdee-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🎯",
    title: { en: "TDEE Calculator", zh: "TDEE \u8ba1\u7b97\u5668" },
    description: { en: "Calculate Total Daily Energy Expenditure. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6bcf\u65e5\u603b\u80fd\u91cf\u6d88\u8017\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["tdee calculator"], zh: ["TDEE \u8ba1\u7b97\u5668"] },
  },
  {
    slug: "calorie-calculator",
    subdomainSlug: "calorie-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🍎",
    title: { en: "Calorie Calculator", zh: "\u70ed\u91cf\u8ba1\u7b97\u5668" },
    description: { en: "Calculate daily calorie needs. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6bcf\u65e5\u70ed\u91cf\u9700\u6c42\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["calorie calculator"], zh: ["\u70ed\u91cf\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "body-fat-calculator",
    subdomainSlug: "body-fat-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "📏",
    title: { en: "Body Fat Calculator", zh: "\u4f53\u8102\u7387\u8ba1\u7b97\u5668" },
    description: { en: "Estimate your body fat percentage. Free online calculator — no sign-up required.", zh: "\u4f30\u7b97\u4f53\u8102\u7387\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["body fat calculator"], zh: ["\u4f53\u8102\u7387\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "running-pace-calculator",
    subdomainSlug: "running-pace-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🏃",
    title: { en: "Running Pace Calculator", zh: "\u8dd1\u6b65\u914d\u901f\u8ba1\u7b97\u5668" },
    description: { en: "Calculate running pace and finish times. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u8dd1\u6b65\u914d\u901f\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["running pace calculator"], zh: ["\u8dd1\u6b65\u914d\u901f\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "concrete-calculator",
    subdomainSlug: "concrete-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🧱",
    title: { en: "Concrete Calculator", zh: "\u6df7\u51dd\u571f\u8ba1\u7b97\u5668" },
    description: { en: "Calculate concrete volume needed. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u6df7\u51dd\u571f\u4f53\u79ef\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["concrete calculator"], zh: ["\u6df7\u51dd\u571f\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "paint-calculator",
    subdomainSlug: "paint-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🎨",
    title: { en: "Paint Calculator", zh: "\u6d82\u6599\u8ba1\u7b97\u5668" },
    description: { en: "Estimate paint needed for surfaces. Free online calculator — no sign-up required.", zh: "\u4f30\u7b97\u6d82\u6599\u7528\u91cf\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["paint calculator"], zh: ["\u6d82\u6599\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "tile-calculator",
    subdomainSlug: "tile-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🔲",
    title: { en: "Tile Calculator", zh: "\u74f7\u7816\u8ba1\u7b97\u5668" },
    description: { en: "Calculate tiles needed for floor or wall. Free online calculator — no sign-up required.", zh: "\u8ba1\u7b97\u74f7\u7816\u6570\u91cf\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["tile calculator"], zh: ["\u74f7\u7816\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "flooring-calculator",
    subdomainSlug: "flooring-calculator",
    category: "calc",
    subdomain: "calc",
    icon: "🪵",
    title: { en: "Flooring Calculator", zh: "\u5730\u677f\u8ba1\u7b97\u5668" },
    description: { en: "Estimate flooring material needed. Free online calculator — no sign-up required.", zh: "\u4f30\u7b97\u5730\u677f\u6750\u6599\u3002 \u514d\u8d39\u5728\u7ebf\u8ba1\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["flooring calculator"], zh: ["\u5730\u677f\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "audio-convert",
    subdomainSlug: "convert",
    category: "audio",
    subdomain: "audio",
    icon: "🎵",
    title: { en: "Audio Converter", zh: "\u97f3\u9891\u8f6c\u6362\u5668" },
    description: { en: "Convert audio files between MP3, WAV, OGG, AAC, and more. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u591a\u79cd\u97f3\u9891\u683c\u5f0f\u4e4b\u95f4\u8f6c\u6362\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio convert"], zh: ["\u97f3\u9891\u8f6c\u6362\u5668"] },
  },
  {
    slug: "audio-trim",
    subdomainSlug: "trim",
    category: "audio",
    subdomain: "audio",
    icon: "✂️",
    title: { en: "Audio Trimmer", zh: "\u97f3\u9891\u88c1\u526a" },
    description: { en: "Cut and trim audio files to exact ranges. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u7cbe\u786e\u88c1\u526a\u97f3\u9891\u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio trim"], zh: ["\u97f3\u9891\u88c1\u526a"] },
  },
  {
    slug: "audio-merge",
    subdomainSlug: "merge",
    category: "audio",
    subdomain: "audio",
    icon: "🔗",
    title: { en: "Audio Merger", zh: "\u97f3\u9891\u5408\u5e76" },
    description: { en: "Combine multiple audio files into one. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5408\u5e76\u591a\u4e2a\u97f3\u9891\u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio merge"], zh: ["\u97f3\u9891\u5408\u5e76"] },
  },
  {
    slug: "audio-compress",
    subdomainSlug: "compress",
    category: "audio",
    subdomain: "audio",
    icon: "🗜️",
    title: { en: "Audio Compressor", zh: "\u97f3\u9891\u538b\u7f29" },
    description: { en: "Reduce audio file size while maintaining quality. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u4fdd\u6301\u97f3\u8d28\u7684\u540c\u65f6\u51cf\u5c0f\u6587\u4ef6\u5927\u5c0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio compress"], zh: ["\u97f3\u9891\u538b\u7f29"] },
  },
  {
    slug: "audio-volume",
    subdomainSlug: "volume",
    category: "audio",
    subdomain: "audio",
    icon: "🔊",
    title: { en: "Audio Volume Adjuster", zh: "\u97f3\u91cf\u8c03\u8282" },
    description: { en: "Increase or decrease audio volume. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u8c03\u8282\u97f3\u9891\u97f3\u91cf\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio volume"], zh: ["\u97f3\u91cf\u8c03\u8282"] },
  },
  {
    slug: "audio-speed",
    subdomainSlug: "speed",
    category: "audio",
    subdomain: "audio",
    icon: "⏩",
    title: { en: "Audio Speed Changer", zh: "\u97f3\u9891\u53d8\u901f" },
    description: { en: "Change the playback speed of audio files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u6539\u53d8\u97f3\u9891\u64ad\u653e\u901f\u5ea6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio speed"], zh: ["\u97f3\u9891\u53d8\u901f"] },
  },
  {
    slug: "audio-extract",
    subdomainSlug: "extract",
    category: "audio",
    subdomain: "audio",
    icon: "🎧",
    title: { en: "Audio Extractor", zh: "\u97f3\u9891\u63d0\u53d6\u5668" },
    description: { en: "Extract and isolate audio tracks from video or audio files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4ece\u89c6\u9891\u6216\u97f3\u9891\u6587\u4ef6\u4e2d\u63d0\u53d6\u5e76\u5206\u79bb\u97f3\u8f68\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["audio extractor", "extract audio track"], zh: ["\u97f3\u9891\u63d0\u53d6\u5668"] },
  },
  {
    slug: "json-formatter-validator",
    subdomainSlug: "json-formatter-validator",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "JSON Formatter & Validator", zh: "JSON \u683c\u5f0f\u5316\u4e0e\u9a8c\u8bc1" },
    description: { en: "Format, validate, and beautify JSON data. Free online tool — runs in your browser, no sign-up required.", zh: "\u683c\u5f0f\u5316\u3001\u9a8c\u8bc1\u548c\u7f8e\u5316 JSON \u6570\u636e\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json formatter validator"], zh: ["JSON \u683c\u5f0f\u5316\u4e0e\u9a8c\u8bc1"] },
  },
  {
    slug: "json-diff",
    subdomainSlug: "json-diff",
    category: "data",
    subdomain: "data",
    icon: "🔍",
    title: { en: "JSON Diff", zh: "JSON \u5dee\u5f02\u6bd4\u8f83" },
    description: { en: "Compare two JSON files and find differences. Free online tool — runs in your browser, no sign-up required.", zh: "\u6bd4\u8f83\u4e24\u4e2a JSON \u6587\u4ef6\u7684\u5dee\u5f02\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json diff"], zh: ["JSON \u5dee\u5f02\u6bd4\u8f83"] },
  },
  {
    slug: "json-to-csv",
    subdomainSlug: "json-to-csv",
    category: "data",
    subdomain: "data",
    icon: "📊",
    title: { en: "JSON to CSV", zh: "JSON \u8f6c CSV" },
    description: { en: "Convert JSON data to CSV format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 JSON \u6570\u636e\u8f6c\u4e3a CSV \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json to csv"], zh: ["JSON \u8f6c CSV"] },
  },
  {
    slug: "csv-to-json",
    subdomainSlug: "csv-to-json",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "CSV to JSON", zh: "CSV \u8f6c JSON" },
    description: { en: "Convert CSV data to JSON format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 CSV \u6570\u636e\u8f6c\u4e3a JSON \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv to json"], zh: ["CSV \u8f6c JSON"] },
  },
  {
    slug: "json-to-xml",
    subdomainSlug: "json-to-xml",
    category: "data",
    subdomain: "data",
    icon: "📄",
    title: { en: "JSON to XML", zh: "JSON \u8f6c XML" },
    description: { en: "Convert JSON data to XML format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 JSON \u6570\u636e\u8f6c\u4e3a XML \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json to xml"], zh: ["JSON \u8f6c XML"] },
  },
  {
    slug: "xml-to-json",
    subdomainSlug: "xml-to-json",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "XML to JSON", zh: "XML \u8f6c JSON" },
    description: { en: "Convert XML data to JSON format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 XML \u6570\u636e\u8f6c\u4e3a JSON \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["xml to json"], zh: ["XML \u8f6c JSON"] },
  },
  {
    slug: "json-to-yaml",
    subdomainSlug: "json-to-yaml",
    category: "data",
    subdomain: "data",
    icon: "📝",
    title: { en: "JSON to YAML", zh: "JSON \u8f6c YAML" },
    description: { en: "Convert JSON data to YAML format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 JSON \u6570\u636e\u8f6c\u4e3a YAML \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json to yaml"], zh: ["JSON \u8f6c YAML"] },
  },
  {
    slug: "yaml-to-json",
    subdomainSlug: "yaml-to-json",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "YAML to JSON", zh: "YAML \u8f6c JSON" },
    description: { en: "Convert YAML data to JSON format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 YAML \u6570\u636e\u8f6c\u4e3a JSON \u683c\u5f0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["yaml to json"], zh: ["YAML \u8f6c JSON"] },
  },
  {
    slug: "csv-viewer",
    subdomainSlug: "csv-viewer",
    category: "data",
    subdomain: "data",
    icon: "👀",
    title: { en: "CSV Viewer", zh: "CSV \u67e5\u770b\u5668" },
    description: { en: "View and preview CSV data in a table. Free online tool — runs in your browser, no sign-up required.", zh: "\u4ee5\u8868\u683c\u5f62\u5f0f\u67e5\u770b CSV \u6570\u636e\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv viewer"], zh: ["CSV \u67e5\u770b\u5668"] },
  },
  {
    slug: "csv-split",
    subdomainSlug: "csv-split",
    category: "data",
    subdomain: "data",
    icon: "✂️",
    title: { en: "CSV Split", zh: "CSV \u62c6\u5206" },
    description: { en: "Split large CSV files into smaller ones. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06\u5927 CSV \u6587\u4ef6\u62c6\u5206\u4e3a\u5c0f\u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv split"], zh: ["CSV \u62c6\u5206"] },
  },
  {
    slug: "csv-merge",
    subdomainSlug: "csv-merge",
    category: "data",
    subdomain: "data",
    icon: "🔗",
    title: { en: "CSV Merge", zh: "CSV \u5408\u5e76" },
    description: { en: "Combine multiple CSV files into one. Free online tool — runs in your browser, no sign-up required.", zh: "\u5408\u5e76\u591a\u4e2a CSV \u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv merge"], zh: ["CSV \u5408\u5e76"] },
  },
  {
    slug: "csv-remove-duplicates",
    subdomainSlug: "csv-remove-duplicates",
    category: "data",
    subdomain: "data",
    icon: "🔄",
    title: { en: "CSV Remove Duplicates", zh: "CSV \u53bb\u91cd" },
    description: { en: "Remove duplicate rows from CSV files. Free online tool — runs in your browser, no sign-up required.", zh: "\u79fb\u9664 CSV \u4e2d\u7684\u91cd\u590d\u884c\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv remove duplicates"], zh: ["CSV \u53bb\u91cd"] },
  },
  {
    slug: "excel-to-csv",
    subdomainSlug: "excel-to-csv",
    category: "data",
    subdomain: "data",
    icon: "📊",
    title: { en: "Excel to CSV", zh: "Excel \u8f6c CSV" },
    description: { en: "Convert Excel spreadsheets to CSV format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 Excel \u8868\u683c\u8f6c\u4e3a CSV\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["excel to csv"], zh: ["Excel \u8f6c CSV"] },
  },
  {
    slug: "csv-to-excel",
    subdomainSlug: "csv-to-excel",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "CSV to Excel", zh: "CSV \u8f6c Excel" },
    description: { en: "Convert CSV data to Excel format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 CSV \u6570\u636e\u8f6c\u4e3a Excel\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["csv to excel"], zh: ["CSV \u8f6c Excel"] },
  },
  {
    slug: "excel-to-json",
    subdomainSlug: "excel-to-json",
    category: "data",
    subdomain: "data",
    icon: "📊",
    title: { en: "Excel to JSON", zh: "Excel \u8f6c JSON" },
    description: { en: "Convert Excel spreadsheets to JSON format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 Excel \u8868\u683c\u8f6c\u4e3a JSON\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["excel to json"], zh: ["Excel \u8f6c JSON"] },
  },
  {
    slug: "json-to-excel",
    subdomainSlug: "json-to-excel",
    category: "data",
    subdomain: "data",
    icon: "📋",
    title: { en: "JSON to Excel", zh: "JSON \u8f6c Excel" },
    description: { en: "Convert JSON data to Excel format. Free online tool — runs in your browser, no sign-up required.", zh: "\u5c06 JSON \u6570\u636e\u8f6c\u4e3a Excel\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["json to excel"], zh: ["JSON \u8f6c Excel"] },
  },
  {
    slug: "xml-formatter",
    subdomainSlug: "xml-formatter",
    category: "data",
    subdomain: "data",
    icon: "📄",
    title: { en: "XML Formatter", zh: "XML \u683c\u5f0f\u5316" },
    description: { en: "Format and beautify XML data. Free online tool — runs in your browser, no sign-up required.", zh: "\u683c\u5f0f\u5316\u548c\u7f8e\u5316 XML \u6570\u636e\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["xml formatter"], zh: ["XML \u683c\u5f0f\u5316"] },
  },
  {
    slug: "yaml-validator",
    subdomainSlug: "yaml-validator",
    category: "data",
    subdomain: "data",
    icon: "✅",
    title: { en: "YAML Validator", zh: "YAML \u9a8c\u8bc1\u5668" },
    description: { en: "Validate and format YAML data. Free online tool — runs in your browser, no sign-up required.", zh: "\u9a8c\u8bc1\u548c\u683c\u5f0f\u5316 YAML \u6570\u636e\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["yaml validator"], zh: ["YAML \u9a8c\u8bc1\u5668"] },
  },
  {
    slug: "sql-formatter",
    subdomainSlug: "sql-formatter",
    category: "data",
    subdomain: "data",
    icon: "💾",
    title: { en: "SQL Formatter", zh: "SQL \u683c\u5f0f\u5316" },
    description: { en: "Format and beautify SQL queries. Free online tool — runs in your browser, no sign-up required.", zh: "\u683c\u5f0f\u5316 SQL \u67e5\u8be2\u8bed\u53e5\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["sql formatter"], zh: ["SQL \u683c\u5f0f\u5316"] },
  },
  {
    slug: "regex-tester",
    subdomainSlug: "regex-tester",
    category: "data",
    subdomain: "data",
    icon: "🔎",
    title: { en: "Regex Tester", zh: "\u6b63\u5219\u8868\u8fbe\u5f0f\u6d4b\u8bd5\u5668" },
    description: { en: "Test regular expressions with real-time matching. Free online tool — runs in your browser, no sign-up required.", zh: "\u5b9e\u65f6\u6d4b\u8bd5\u6b63\u5219\u8868\u8fbe\u5f0f\u5339\u914d\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["regex tester"], zh: ["\u6b63\u5219\u8868\u8fbe\u5f0f\u6d4b\u8bd5\u5668"] },
  },
  {
    slug: "unix-timestamp-converter",
    subdomainSlug: "unix-timestamp-converter",
    category: "data",
    subdomain: "data",
    icon: "🕐",
    title: { en: "Unix Timestamp Converter", zh: "Unix \u65f6\u95f4\u6233\u8f6c\u6362\u5668" },
    description: { en: "Convert between Unix timestamps and human-readable dates. Free online tool — runs in your browser, no sign-up required.", zh: "\u5728 Unix \u65f6\u95f4\u6233\u548c\u53ef\u8bfb\u65e5\u671f\u4e4b\u95f4\u8f6c\u6362\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["unix timestamp converter"], zh: ["Unix \u65f6\u95f4\u6233\u8f6c\u6362\u5668"] },
  },
  {
    slug: "url-qr-code-generator",
    subdomainSlug: "url-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "🔗",
    title: { en: "URL QR Code Generator", zh: "URL \u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for URLs and links. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210 URL \u94fe\u63a5\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["url qr code generator"], zh: ["URL \u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "wifi-qr-code-generator",
    subdomainSlug: "wifi-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📶",
    title: { en: "Wi-Fi QR Code Generator", zh: "Wi-Fi \u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for Wi-Fi network credentials. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210 Wi-Fi \u7f51\u7edc\u51ed\u636e\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["wifi qr code generator"], zh: ["Wi-Fi \u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "vcard-qr-code-generator",
    subdomainSlug: "vcard-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "👤",
    title: { en: "vCard QR Code Generator", zh: "vCard \u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for contact information. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u8054\u7cfb\u4eba\u4fe1\u606f\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["vcard qr code generator"], zh: ["vCard \u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "email-qr-code-generator",
    subdomainSlug: "email-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📧",
    title: { en: "Email QR Code Generator", zh: "\u90ae\u4ef6\u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for email addresses. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u90ae\u4ef6\u5730\u5740\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["email qr code generator"], zh: ["\u90ae\u4ef6\u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "sms-qr-code-generator",
    subdomainSlug: "sms-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "💬",
    title: { en: "SMS QR Code Generator", zh: "\u77ed\u4fe1\u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for SMS messages. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u77ed\u4fe1\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["sms qr code generator"], zh: ["\u77ed\u4fe1\u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "phone-qr-code-generator",
    subdomainSlug: "phone-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📞",
    title: { en: "Phone QR Code Generator", zh: "\u7535\u8bdd\u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for phone numbers. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u7535\u8bdd\u53f7\u7801\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["phone qr code generator"], zh: ["\u7535\u8bdd\u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "calendar-event-qr-code-generator",
    subdomainSlug: "calendar-event-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📅",
    title: { en: "Calendar Event QR Code Generator", zh: "\u65e5\u5386\u4e8b\u4ef6\u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate QR codes for calendar events. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u65e5\u5386\u4e8b\u4ef6\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["calendar event qr code generator"], zh: ["\u65e5\u5386\u4e8b\u4ef6\u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "qr-code-scanner",
    subdomainSlug: "qr-code-scanner",
    category: "qr",
    subdomain: "qr",
    icon: "📷",
    title: { en: "QR Code Scanner", zh: "\u4e8c\u7ef4\u7801\u626b\u63cf\u5668" },
    description: { en: "Scan and decode QR codes from images or camera. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u626b\u63cf\u548c\u89e3\u7801\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["qr code scanner"], zh: ["\u4e8c\u7ef4\u7801\u626b\u63cf\u5668"] },
  },
  {
    slug: "qr-code-with-logo",
    subdomainSlug: "qr-code-with-logo",
    category: "qr",
    subdomain: "qr",
    icon: "🎨",
    title: { en: "QR Code With Logo", zh: "\u5e26 Logo \u7684\u4e8c\u7ef4\u7801" },
    description: { en: "Generate QR codes with custom logos and colors. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u5e26\u81ea\u5b9a\u4e49 Logo \u548c\u989c\u8272\u7684\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["qr code with logo"], zh: ["\u5e26 Logo \u7684\u4e8c\u7ef4\u7801"] },
  },
  {
    slug: "bulk-qr-code-generator",
    subdomainSlug: "bulk-qr-code-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📦",
    title: { en: "Bulk QR Code Generator", zh: "\u6279\u91cf\u4e8c\u7ef4\u7801\u751f\u6210\u5668" },
    description: { en: "Generate multiple QR codes at once from a list. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u6279\u91cf\u751f\u6210\u4e8c\u7ef4\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["bulk qr code generator"], zh: ["\u6279\u91cf\u4e8c\u7ef4\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "barcode-generator",
    subdomainSlug: "barcode-generator",
    category: "qr",
    subdomain: "qr",
    icon: "📊",
    title: { en: "Barcode Generator", zh: "\u6761\u7801\u751f\u6210\u5668" },
    description: { en: "Generate barcodes in Code 128, EAN, UPC formats. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210 Code 128\u3001EAN\u3001UPC \u683c\u5f0f\u6761\u7801\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["barcode generator"], zh: ["\u6761\u7801\u751f\u6210\u5668"] },
  },
  {
    slug: "gs1-check-digit-calculator",
    subdomainSlug: "gs1-check-digit-calculator",
    category: "qr",
    subdomain: "qr",
    icon: "🔢",
    title: { en: "GS1 Check Digit Calculator", zh: "GS1 \u6821\u9a8c\u4f4d\u8ba1\u7b97\u5668" },
    description: { en: "Calculate GS1 check digits for GTINs. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u8ba1\u7b97 GTIN \u7684 GS1 \u6821\u9a8c\u4f4d\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["gs1 check digit calculator"], zh: ["GS1 \u6821\u9a8c\u4f4d\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "printable-barcode-labels",
    subdomainSlug: "printable-barcode-labels",
    category: "qr",
    subdomain: "qr",
    icon: "🏷️",
    title: { en: "Printable Barcode Labels", zh: "\u53ef\u6253\u5370\u6761\u7801\u6807\u7b7e" },
    description: { en: "Generate printable barcode label sheets. Free online tool — no sign-up, runs entirely in your browser.", zh: "\u751f\u6210\u53ef\u6253\u5370\u7684\u6761\u7801\u6807\u7b7e\u9875\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\uff0c\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["printable barcode labels"], zh: ["\u53ef\u6253\u5370\u6761\u7801\u6807\u7b7e"] },
  },
  {
    slug: "video-convert",
    subdomainSlug: "convert",
    category: "video",
    subdomain: "video",
    icon: "🎬",
    title: { en: "Video Converter", zh: "\u89c6\u9891\u8f6c\u6362\u5668" },
    description: { en: "Convert video files between formats. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u591a\u79cd\u89c6\u9891\u683c\u5f0f\u4e4b\u95f4\u8f6c\u6362\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video convert"], zh: ["\u89c6\u9891\u8f6c\u6362\u5668"] },
  },
  {
    slug: "video-to-gif",
    subdomainSlug: "video-to-gif",
    category: "video",
    subdomain: "video",
    icon: "🎞️",
    title: { en: "Video to GIF", zh: "\u89c6\u9891\u8f6c GIF" },
    description: { en: "Convert video clips to animated GIFs. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06\u89c6\u9891\u7247\u6bb5\u8f6c\u4e3a GIF \u52a8\u56fe\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video to gif"], zh: ["\u89c6\u9891\u8f6c GIF"] },
  },
  {
    slug: "gif-to-video",
    subdomainSlug: "gif-to-video",
    category: "video",
    subdomain: "video",
    icon: "🎬",
    title: { en: "GIF to Video", zh: "GIF \u8f6c\u89c6\u9891" },
    description: { en: "Convert animated GIFs to video files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5c06 GIF \u52a8\u56fe\u8f6c\u4e3a\u89c6\u9891\u6587\u4ef6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["gif to video"], zh: ["GIF \u8f6c\u89c6\u9891"] },
  },
  {
    slug: "video-extract-audio",
    subdomainSlug: "extract-audio",
    category: "video",
    subdomain: "video",
    icon: "🎵",
    title: { en: "Video to Audio Converter", zh: "\u89c6\u9891\u8f6c\u97f3\u9891" },
    description: { en: "Convert video files to audio by extracting the soundtrack. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4ece\u89c6\u9891\u6587\u4ef6\u63d0\u53d6\u97f3\u8f68\u5e76\u8f6c\u6362\u4e3a\u97f3\u9891\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video to audio", "extract audio from video"], zh: ["\u89c6\u9891\u8f6c\u97f3\u9891"] },
  },
  {
    slug: "video-trim",
    subdomainSlug: "trim",
    category: "video",
    subdomain: "video",
    icon: "✂️",
    title: { en: "Video Trimmer", zh: "\u89c6\u9891\u88c1\u526a" },
    description: { en: "Cut and trim video clips. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u88c1\u526a\u89c6\u9891\u7247\u6bb5\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video trim"], zh: ["\u89c6\u9891\u88c1\u526a"] },
  },
  {
    slug: "video-compress",
    subdomainSlug: "compress",
    category: "video",
    subdomain: "video",
    icon: "🗜️",
    title: { en: "Video Compressor", zh: "\u89c6\u9891\u538b\u7f29" },
    description: { en: "Reduce video file size while maintaining quality. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5728\u4fdd\u6301\u753b\u8d28\u7684\u540c\u65f6\u51cf\u5c0f\u89c6\u9891\u5927\u5c0f\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video compress"], zh: ["\u89c6\u9891\u538b\u7f29"] },
  },
  {
    slug: "video-resize",
    subdomainSlug: "resize",
    category: "video",
    subdomain: "video",
    icon: "📐",
    title: { en: "Video Resizer", zh: "\u89c6\u9891\u8c03\u6574\u5927\u5c0f" },
    description: { en: "Resize videos to different dimensions. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u8c03\u6574\u89c6\u9891\u5c3a\u5bf8\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video resize"], zh: ["\u89c6\u9891\u8c03\u6574\u5927\u5c0f"] },
  },
  {
    slug: "video-rotate",
    subdomainSlug: "rotate",
    category: "video",
    subdomain: "video",
    icon: "🔄",
    title: { en: "Video Rotator", zh: "\u89c6\u9891\u65cb\u8f6c" },
    description: { en: "Rotate video by 90°, 180°, or 270°. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u65cb\u8f6c\u89c6\u9891 90°\u3001180° \u6216 270°\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video rotate"], zh: ["\u89c6\u9891\u65cb\u8f6c"] },
  },
  {
    slug: "video-speed",
    subdomainSlug: "speed",
    category: "video",
    subdomain: "video",
    icon: "⏩",
    title: { en: "Video Speed Changer", zh: "\u89c6\u9891\u53d8\u901f" },
    description: { en: "Change the playback speed of videos. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u6539\u53d8\u89c6\u9891\u64ad\u653e\u901f\u5ea6\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video speed"], zh: ["\u89c6\u9891\u53d8\u901f"] },
  },
  {
    slug: "video-reverse",
    subdomainSlug: "reverse",
    category: "video",
    subdomain: "video",
    icon: "◀️",
    title: { en: "Reverse Video", zh: "\u89c6\u9891\u5012\u653e" },
    description: { en: "Play video in reverse. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u5012\u653e\u89c6\u9891\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video reverse"], zh: ["\u89c6\u9891\u5012\u653e"] },
  },
  {
    slug: "video-mute",
    subdomainSlug: "mute",
    category: "video",
    subdomain: "video",
    icon: "🔇",
    title: { en: "Mute Video", zh: "\u89c6\u9891\u9759\u97f3" },
    description: { en: "Remove audio from video files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u79fb\u9664\u89c6\u9891\u4e2d\u7684\u97f3\u9891\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video mute"], zh: ["\u89c6\u9891\u9759\u97f3"] },
  },
  {
    slug: "video-volume",
    subdomainSlug: "volume",
    category: "video",
    subdomain: "video",
    icon: "🔊",
    title: { en: "Video Volume Adjuster", zh: "\u89c6\u9891\u97f3\u91cf\u8c03\u8282" },
    description: { en: "Adjust video volume level. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u8c03\u8282\u89c6\u9891\u97f3\u91cf\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video volume"], zh: ["\u89c6\u9891\u97f3\u91cf\u8c03\u8282"] },
  },
  {
    slug: "video-watermark",
    subdomainSlug: "watermark",
    category: "video",
    subdomain: "video",
    icon: "💧",
    title: { en: "Video Watermark", zh: "\u89c6\u9891\u6c34\u5370" },
    description: { en: "Add text or image watermarks to videos. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a\u89c6\u9891\u6dfb\u52a0\u6c34\u5370\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video watermark"], zh: ["\u89c6\u9891\u6c34\u5370"] },
  },
  {
    slug: "video-subtitles",
    subdomainSlug: "subtitles",
    category: "video",
    subdomain: "video",
    icon: "📝",
    title: { en: "Video Subtitles", zh: "\u89c6\u9891\u5b57\u5e55" },
    description: { en: "Add subtitles to video files. Free online tool — no upload, no sign-up, runs entirely in your browser.", zh: "\u4e3a\u89c6\u9891\u6dfb\u52a0\u5b57\u5e55\u3002 \u514d\u8d39\u3001\u65e0\u9700\u6ce8\u518c\u3001\u4e0d\u4e0a\u4f20\uff0c\u5b8c\u5168\u5728\u6d4f\u89c8\u5668\u4e2d\u8fd0\u884c\u3002" },
    keywords: { en: ["video subtitles"], zh: ["\u89c6\u9891\u5b57\u5e55"] },
  },
  {
    slug: "utm-builder",
    subdomainSlug: "utm-builder",
    category: "web",
    subdomain: "web",
    icon: "🔗",
    title: { en: "UTM Builder", zh: "UTM \u94fe\u63a5\u751f\u6210\u5668" },
    description: { en: "Create campaign URLs with UTM parameters. Free online tool — no sign-up required.", zh: "\u521b\u5efa\u5e26 UTM \u53c2\u6570\u7684\u8425\u9500\u94fe\u63a5\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["utm builder"], zh: ["UTM \u94fe\u63a5\u751f\u6210\u5668"] },
  },
  {
    slug: "meta-tag-generator",
    subdomainSlug: "meta-tag-generator",
    category: "web",
    subdomain: "web",
    icon: "🏷️",
    title: { en: "Meta Tag Generator", zh: "Meta \u6807\u7b7e\u751f\u6210\u5668" },
    description: { en: "Generate title, description, and social metadata. Free online tool — no sign-up required.", zh: "\u751f\u6210\u6807\u9898\u3001\u63cf\u8ff0\u548c\u793e\u4ea4\u5143\u6570\u636e\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["meta tag generator"], zh: ["Meta \u6807\u7b7e\u751f\u6210\u5668"] },
  },
  {
    slug: "open-graph-preview",
    subdomainSlug: "open-graph-preview",
    category: "web",
    subdomain: "web",
    icon: "👀",
    title: { en: "Open Graph Preview", zh: "Open Graph \u9884\u89c8" },
    description: { en: "Preview social cards and generate OG tags. Free online tool — no sign-up required.", zh: "\u9884\u89c8\u793e\u4ea4\u5361\u7247\u5e76\u751f\u6210 OG \u6807\u7b7e\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["open graph preview"], zh: ["Open Graph \u9884\u89c8"] },
  },
  {
    slug: "robots-txt-tester",
    subdomainSlug: "robots-txt-tester",
    category: "web",
    subdomain: "web",
    icon: "🤖",
    title: { en: "Robots.txt Tester", zh: "Robots.txt \u6d4b\u8bd5\u5668" },
    description: { en: "Test whether a page is allowed by robots.txt. Free online tool — no sign-up required.", zh: "\u6d4b\u8bd5\u9875\u9762\u662f\u5426\u88ab robots.txt \u5141\u8bb8\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["robots txt tester"], zh: ["Robots.txt \u6d4b\u8bd5\u5668"] },
  },
  {
    slug: "sitemap-validator",
    subdomainSlug: "sitemap-validator",
    category: "web",
    subdomain: "web",
    icon: "🗺️",
    title: { en: "Sitemap Validator", zh: "Sitemap \u9a8c\u8bc1\u5668" },
    description: { en: "Validate XML sitemaps and inspect URLs. Free online tool — no sign-up required.", zh: "\u9a8c\u8bc1 XML Sitemap \u5e76\u68c0\u67e5 URL\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["sitemap validator"], zh: ["Sitemap \u9a8c\u8bc1\u5668"] },
  },
  {
    slug: "hreflang-generator",
    subdomainSlug: "hreflang-generator",
    category: "web",
    subdomain: "web",
    icon: "🌐",
    title: { en: "Hreflang Generator", zh: "Hreflang \u751f\u6210\u5668" },
    description: { en: "Generate hreflang tags for multilingual pages. Free online tool — no sign-up required.", zh: "\u4e3a\u591a\u8bed\u8a00\u9875\u9762\u751f\u6210 hreflang \u6807\u7b7e\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["hreflang generator"], zh: ["Hreflang \u751f\u6210\u5668"] },
  },
  {
    slug: "redirect-checker",
    subdomainSlug: "redirect-checker",
    category: "web",
    subdomain: "web",
    icon: "↪️",
    title: { en: "Redirect Checker", zh: "\u91cd\u5b9a\u5411\u68c0\u67e5\u5668" },
    description: { en: "Follow redirect hops and detect loops. Free online tool — no sign-up required.", zh: "\u8ffd\u8e2a\u91cd\u5b9a\u5411\u94fe\u5e76\u53d1\u73b0\u5faa\u73af\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["redirect checker"], zh: ["\u91cd\u5b9a\u5411\u68c0\u67e5\u5668"] },
  },
  {
    slug: "http-header-checker",
    subdomainSlug: "http-header-checker",
    category: "web",
    subdomain: "web",
    icon: "📋",
    title: { en: "HTTP Header Checker", zh: "HTTP \u54cd\u5e94\u5934\u68c0\u67e5\u5668" },
    description: { en: "Inspect response headers with caching guidance. Free online tool — no sign-up required.", zh: "\u68c0\u67e5\u54cd\u5e94\u5934\u5e76\u63d0\u4f9b\u7f13\u5b58\u5efa\u8bae\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["http header checker"], zh: ["HTTP \u54cd\u5e94\u5934\u68c0\u67e5\u5668"] },
  },
  {
    slug: "ssl-certificate-checker",
    subdomainSlug: "ssl-certificate-checker",
    category: "web",
    subdomain: "web",
    icon: "🔒",
    title: { en: "SSL Certificate Checker", zh: "SSL \u8bc1\u4e66\u68c0\u67e5\u5668" },
    description: { en: "Review SSL certificate details and validity. Free online tool — no sign-up required.", zh: "\u68c0\u67e5 SSL \u8bc1\u4e66\u8be6\u60c5\u548c\u6709\u6548\u671f\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["ssl certificate checker"], zh: ["SSL \u8bc1\u4e66\u68c0\u67e5\u5668"] },
  },
  {
    slug: "dns-lookup",
    subdomainSlug: "dns-lookup",
    category: "web",
    subdomain: "web",
    icon: "🌐",
    title: { en: "DNS Lookup", zh: "DNS \u67e5\u8be2" },
    description: { en: "Resolve DNS records for a domain. Free online tool — no sign-up required.", zh: "\u67e5\u8be2\u57df\u540d\u7684 DNS \u8bb0\u5f55\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["dns lookup"], zh: ["DNS \u67e5\u8be2"] },
  },
  {
    slug: "ip-subnet-calculator",
    subdomainSlug: "ip-subnet-calculator",
    category: "web",
    subdomain: "web",
    icon: "🖥️",
    title: { en: "IP/Subnet Calculator", zh: "IP/\u5b50\u7f51\u8ba1\u7b97\u5668" },
    description: { en: "Calculate IPv4 network, broadcast, and host range. Free online tool — no sign-up required.", zh: "\u8ba1\u7b97 IPv4 \u7f51\u7edc\u548c\u4e3b\u673a\u8303\u56f4\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["ip subnet calculator"], zh: ["IP/\u5b50\u7f51\u8ba1\u7b97\u5668"] },
  },
  {
    slug: "jwt-decoder",
    subdomainSlug: "jwt-decoder",
    category: "web",
    subdomain: "web",
    icon: "🔑",
    title: { en: "JWT Decoder", zh: "JWT \u89e3\u7801\u5668" },
    description: { en: "Decode JWT headers and payloads locally. Free online tool — no sign-up required.", zh: "\u5728\u672c\u5730\u89e3\u7801 JWT\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["jwt decoder"], zh: ["JWT \u89e3\u7801\u5668"] },
  },
  {
    slug: "uuid-generator",
    subdomainSlug: "uuid-generator",
    category: "web",
    subdomain: "web",
    icon: "🆔",
    title: { en: "UUID Generator", zh: "UUID \u751f\u6210\u5668" },
    description: { en: "Generate secure UUID v4 identifiers. Free online tool — no sign-up required.", zh: "\u751f\u6210\u5b89\u5168\u7684 UUID v4 \u6807\u8bc6\u7b26\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["uuid generator"], zh: ["UUID \u751f\u6210\u5668"] },
  },
  {
    slug: "hash-generator",
    subdomainSlug: "hash-generator",
    category: "web",
    subdomain: "web",
    icon: "#️⃣",
    title: { en: "Hash Generator", zh: "\u54c8\u5e0c\u751f\u6210\u5668" },
    description: { en: "Generate SHA-256, SHA-384, or SHA-512 hashes. Free online tool — no sign-up required.", zh: "\u751f\u6210 SHA-256/384/512 \u54c8\u5e0c\u3002 \u514d\u8d39\u5728\u7ebf\u5de5\u5177\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["hash generator"], zh: ["\u54c8\u5e0c\u751f\u6210\u5668"] },
  },
  {
    slug: "length-converter",
    subdomainSlug: "length-converter",
    category: "unit",
    subdomain: "unit",
    icon: "📐",
    title: { en: "Length Converter", zh: "\u957f\u5ea6\u6362\u7b97" },
    description: { en: "Convert between units of length: meters, feet, inches, km, miles. Free online converter — no sign-up required.", zh: "\u5728\u7c73\u3001\u82f1\u5c3a\u3001\u82f1\u5bf8\u3001\u516c\u91cc\u3001\u82f1\u91cc\u7b49\u957f\u5ea6\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["length converter"], zh: ["\u957f\u5ea6\u6362\u7b97"] },
  },
  {
    slug: "weight-converter",
    subdomainSlug: "weight-converter",
    category: "unit",
    subdomain: "unit",
    icon: "⚖️",
    title: { en: "Weight Converter", zh: "\u91cd\u91cf\u6362\u7b97" },
    description: { en: "Convert between units of weight: kg, lb, oz, grams. Free online converter — no sign-up required.", zh: "\u5728\u5343\u514b\u3001\u78c5\u3001\u76ce\u53f8\u3001\u514b\u7b49\u91cd\u91cf\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["weight converter"], zh: ["\u91cd\u91cf\u6362\u7b97"] },
  },
  {
    slug: "temperature-converter",
    subdomainSlug: "temperature-converter",
    category: "unit",
    subdomain: "unit",
    icon: "🌡️",
    title: { en: "Temperature Converter", zh: "\u6e29\u5ea6\u6362\u7b97" },
    description: { en: "Convert between Celsius, Fahrenheit, and Kelvin. Free online converter — no sign-up required.", zh: "\u5728\u6444\u6c0f\u3001\u534e\u6c0f\u548c\u5f00\u5c14\u6587\u4e4b\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["temperature converter"], zh: ["\u6e29\u5ea6\u6362\u7b97"] },
  },
  {
    slug: "speed-converter",
    subdomainSlug: "speed-converter",
    category: "unit",
    subdomain: "unit",
    icon: "🏎️",
    title: { en: "Speed Converter", zh: "\u901f\u5ea6\u6362\u7b97" },
    description: { en: "Convert between speed units: km/h, mph, m/s, knots. Free online converter — no sign-up required.", zh: "\u5728 km/h\u3001mph\u3001m/s\u3001\u8282\u7b49\u901f\u5ea6\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["speed converter"], zh: ["\u901f\u5ea6\u6362\u7b97"] },
  },
  {
    slug: "area-converter",
    subdomainSlug: "area-converter",
    category: "unit",
    subdomain: "unit",
    icon: "📐",
    title: { en: "Area Converter", zh: "\u9762\u79ef\u6362\u7b97" },
    description: { en: "Convert between area units: sqm, sqft, acres, hectares. Free online converter — no sign-up required.", zh: "\u5728\u5e73\u65b9\u7c73\u3001\u5e73\u65b9\u82f1\u5c3a\u3001\u82f1\u4ea9\u3001\u516c\u9877\u7b49\u9762\u79ef\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["area converter"], zh: ["\u9762\u79ef\u6362\u7b97"] },
  },
  {
    slug: "volume-converter",
    subdomainSlug: "volume-converter",
    category: "unit",
    subdomain: "unit",
    icon: "🧪",
    title: { en: "Volume Converter", zh: "\u4f53\u79ef\u6362\u7b97" },
    description: { en: "Convert between volume units: liters, gallons, cups, ml. Free online converter — no sign-up required.", zh: "\u5728\u5347\u3001\u52a0\u4ed1\u3001\u676f\u3001\u6beb\u5347\u7b49\u4f53\u79ef\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["volume converter"], zh: ["\u4f53\u79ef\u6362\u7b97"] },
  },
  {
    slug: "time-converter",
    subdomainSlug: "time-converter",
    category: "unit",
    subdomain: "unit",
    icon: "⏰",
    title: { en: "Time Converter", zh: "\u65f6\u95f4\u6362\u7b97" },
    description: { en: "Convert between time units: seconds, minutes, hours, days. Free online converter — no sign-up required.", zh: "\u5728\u79d2\u3001\u5206\u949f\u3001\u5c0f\u65f6\u3001\u5929\u7b49\u65f6\u95f4\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["time converter"], zh: ["\u65f6\u95f4\u6362\u7b97"] },
  },
  {
    slug: "data-storage-converter",
    subdomainSlug: "data-storage-converter",
    category: "unit",
    subdomain: "unit",
    icon: "💾",
    title: { en: "Data Storage Converter", zh: "\u6570\u636e\u5b58\u50a8\u6362\u7b97" },
    description: { en: "Convert between data units: bytes, KB, MB, GB, TB. Free online converter — no sign-up required.", zh: "\u5728\u5b57\u8282\u3001KB\u3001MB\u3001GB\u3001TB \u7b49\u6570\u636e\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["data storage converter"], zh: ["\u6570\u636e\u5b58\u50a8\u6362\u7b97"] },
  },
  {
    slug: "pressure-converter",
    subdomainSlug: "pressure-converter",
    category: "unit",
    subdomain: "unit",
    icon: "🎈",
    title: { en: "Pressure Converter", zh: "\u538b\u529b\u6362\u7b97" },
    description: { en: "Convert between pressure units: Pa, bar, PSI, atm. Free online converter — no sign-up required.", zh: "\u5728\u5e15\u65af\u5361\u3001\u5df4\u3001PSI\u3001\u5927\u6c14\u538b\u7b49\u538b\u529b\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["pressure converter"], zh: ["\u538b\u529b\u6362\u7b97"] },
  },
  {
    slug: "energy-converter",
    subdomainSlug: "energy-converter",
    category: "unit",
    subdomain: "unit",
    icon: "⚡",
    title: { en: "Energy Converter", zh: "\u80fd\u91cf\u6362\u7b97" },
    description: { en: "Convert between energy units: joules, calories, kWh, BTU. Free online converter — no sign-up required.", zh: "\u5728\u7126\u8033\u3001\u5361\u8def\u91cc\u3001\u5343\u74e6\u65f6\u3001BTU \u7b49\u80fd\u91cf\u5355\u4f4d\u95f4\u6362\u7b97\u3002 \u514d\u8d39\u5728\u7ebf\u6362\u7b97\u5668\uff0c\u65e0\u9700\u6ce8\u518c\u3002" },
    keywords: { en: ["energy converter"], zh: ["\u80fd\u91cf\u6362\u7b97"] },
  }
];

// \u5c06 tool-content.ts \u4e2d\u6279\u91cf\u9884\u751f\u6210\u7684\u5dee\u5f02\u5316\u5185\u5bb9\uff08intro/howToSteps/useCases/faq
// /features + \u5185\u94fe/\u9690\u79c1/\u683c\u5f0f\u5b57\u6bb5\uff09\u5408\u5e76\u8fdb ALL_TOOLS\u3002
// \u5206\u79bb\u5b58\u50a8\u4fbf\u4e8e\u300c\u6279\u91cf\u9884\u751f\u6210 + \u4eba\u5de5\u62bd\u68c0\u300d\uff0c\u4e14\u4fdd\u8bc1 relatedSlugs \u80fd\u5582\u7ed9\u4e0b\u65b9\u53cd\u5411\u7d22\u5f15\u3002
for (const tool of ALL_TOOLS) {
  const content = TOOL_CONTENT[tool.slug];
  if (content) Object.assign(tool, content);
}

export function getToolBySlug(slug: string): ToolIndexMeta | undefined {
  return ALL_TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: string): ToolIndexMeta[] {
  return ALL_TOOLS.filter((t) => t.category === category);
}

// 转换类工具判定：slug 形如 "X-to-Y"（pdf-to-word、json-to-csv 等）路由到 /convert/，
// 其余动作型工具（compress/resize/merge…）保持 /tools/。
// 这样格式转换矩阵页与普通工具页分治，避免自我蚕食（审计 §2）。
export function isConvertSlug(slug: string): boolean {
  return /^[a-z0-9]+-to-[a-z0-9]+$/.test(slug);
}

// 工具的路由路径段（不含 locale 前缀、不含域名）。
// 全站内链、sitemap、canonical 都应通过此函数取路径，保证转换类自动指向 /convert/。
export function toolRoutePath(slug: string): string {
  return isConvertSlug(slug) ? `/convert/${slug}/` : `/tools/${slug}/`;
}

export function getToolUrl(tool: ToolIndexMeta, locale: Locale): string {
  return localizedPath(locale, toolRoutePath(tool.slug));
}

export function getLegacyToolUrl(tool: ToolIndexMeta, locale: Locale): string {
  return `https://${tool.subdomain}.toolconv.com${locale === "zh" ? "/zh/" : "/"}${tool.subdomainSlug}/`;
}

// \u6784\u5efa\u5168\u7ad9\u53cd\u5411\u94fe\u63a5\u7d22\u5f15\uff1a\u8bb0\u5f55\u6bcf\u4e2a\u5de5\u5177\u88ab\u54ea\u4e9b\u5de5\u5177\u7684 relatedSlugs \u6307\u5411
// \u7528\u4e8e\u4fdd\u8bc1\u5185\u94fe\u53cc\u5411\u6027\u3001\u6d88\u9664\u5b64\u513f\u9875\uff08\u6bcf\u9875\u81f3\u5c11\u80fd\u62ff\u5230\u5165\u94fe\uff09
const reverseRelatedIndex: Map<string, Set<string>> = (() => {
  const index = new Map<string, Set<string>>();
  for (const tool of ALL_TOOLS) {
    for (const target of tool.relatedSlugs || []) {
      if (!index.has(target)) index.set(target, new Set());
      index.get(target)!.add(tool.slug);
    }
  }
  return index;
})();

// \u5206\u7c7b\u73af\u7d22\u5f15\uff1a\u6bcf\u4e2a\u5206\u7c7b\u5185\u7684\u5de5\u5177\u6309\u6ce8\u518c\u987a\u5e8f\u6392\u6210\u73af\u3002
// \u5de5\u5177 i \u5f3a\u5236\u94fe\u63a5\u73af\u4e0a\u7684 {i-1, i+1, i+2}\uff0c\u4ece\u56fe\u8bba\u4e0a\u4fdd\u8bc1\uff1a
//   \u5f53\u5206\u7c7b\u5185\u5de5\u5177\u6570 ≥4 \u65f6\uff0c\u6bcf\u4e2a\u5de5\u5177\u5728\u540c\u7c7b\u5185\u5165\u94fe\u6070\u4e3a 3\u3001\u65e0\u5b64\u513f\u9875\u3002
// \u8fd9\u662f\u6d88\u9664\u5b64\u513f\u9875\u7684\u786e\u5b9a\u6027\u4fdd\u8bc1\uff0c\u66ff\u4ee3\u539f\u5148"\u53d6\u524d N \u4e2a"\u6216"\u6309\u5206\u6570\u96c6\u4e2d"\u5bfc\u81f4\u7684\u6743\u91cd\u4e0d\u5747\u3002
const categoryRingNeighbors: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  const byCategory = new Map<string, ToolIndexMeta[]>();
  for (const tool of ALL_TOOLS) {
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category)!.push(tool);
  }
  for (const tools of byCategory.values()) {
    const n = tools.length;
    for (let i = 0; i < n; i++) {
      const neighbors = new Set<string>();
      // \u524d 1 + \u540e 2\uff0c\u73af\u5f62\u53d6\u6a21\uff1b\u53bb\u6389\u81ea\u8eab\u4e0e\u91cd\u590d\uff08\u5c0f\u5206\u7c7b\u4f1a\u81ea\u7136\u9000\u5316\uff09
      for (const offset of [-1, 1, 2]) {
        const idx = ((i + offset) % n + n) % n;
        if (idx !== i) neighbors.add(tools[idx].slug);
      }
      map.set(tools[i].slug, [...neighbors]);
    }
  }
  return map;
})();

// \u8ba1\u7b97\u4e24\u4e2a\u5de5\u5177\u7684\u76f8\u5173\u5ea6\u5206\u6570\uff1a\u5173\u952e\u8bcd/\u6807\u9898 token \u91cd\u53e0 + \u540c\u7c7b\u52a0\u6743
// \u7528\u4e8e\u5728\u73af\u90bb\u5c45\u4e4b\u5916\uff0c\u6309\u8bed\u4e49\u76f8\u5173\u5ea6\u8865\u8db3\u5185\u94fe\uff0c\u66ff\u4ee3\u65e0\u8111 slice(0,N)
function relatednessScore(a: ToolIndexMeta, b: ToolIndexMeta): number {
  let score = 0;

  // \u540c\u5206\u7c7b\u57fa\u7840\u52a0\u6743
  if (a.category === b.category) score += 3;

  // \u5173\u952e\u8bcd\uff08en\uff09token \u91cd\u53e0\uff1a\u6bcf\u4e2a\u5171\u4eab\u8bcd +2
  const aKw = new Set(a.keywords.en.flatMap((k) => k.toLowerCase().split(/\s+/)));
  const bKw = new Set(b.keywords.en.flatMap((k) => k.toLowerCase().split(/\s+/)));
  for (const w of aKw) if (bKw.has(w) && w.length > 2) score += 2;

  // \u6807\u9898 token \u91cd\u53e0\uff1a\u6bcf\u4e2a\u5171\u4eab\u8bcd +1\uff08\u6355\u6349 image/pdf/video \u7b49\u5b9e\u4f53\u8bcd\uff09
  const aTitle = new Set(a.title.en.toLowerCase().split(/\s+/));
  const bTitle = new Set(b.title.en.toLowerCase().split(/\s+/));
  for (const w of aTitle) if (bTitle.has(w) && w.length > 2) score += 1;

  return score;
}

// \u91cd\u5199\u540e\u7684\u76f8\u5173\u5de5\u5177\uff08\u6d88\u9664\u5b64\u513f\u9875 + \u8bed\u4e49\u76f8\u5173 + \u53cc\u5411\uff09\uff1a
// ① \u624b\u5de5\u6307\u5b9a\u7684 relatedSlugs\uff08\u6700\u7cbe\u51c6\uff0c\u4f18\u5148\uff09
// ② \u5206\u7c7b\u73af\u90bb\u5c45\uff08\u4fdd\u8bc1\u6bcf\u4e2a\u5de5\u5177\u90fd\u88ab\u94fe\u63a5\uff0c\u6d88\u9664\u5b64\u513f\u9875\u7684\u6838\u5fc3\uff09
// ③ \u53cd\u5411\u94fe\u63a5\uff08\u4fdd\u8bc1\u53cc\u5411\u6027\uff09
// ④ \u76f8\u5173\u5ea6\u6253\u5206\u8865\u8db3\uff08\u542b\u8de8\u5206\u7c7b\u5173\u952e\u8bcd\u91cd\u53e0\uff09\uff0c\u66ff\u4ee3\u539f\u5148\u7684 category slice(0,N)
export function getRelatedTools(tool: ToolIndexMeta, limit = 6): ToolIndexMeta[] {
  const picked: ToolIndexMeta[] = [];
  const seen = new Set<string>([tool.slug]);

  const push = (slug: string) => {
    if (seen.has(slug) || picked.length >= limit) return;
    const t = getToolBySlug(slug);
    if (t) {
      picked.push(t);
      seen.add(slug);
    }
  };

  // ① \u624b\u5de5\u6307\u5b9a\u7684\u9ad8\u76f8\u5173\u5de5\u5177
  (tool.relatedSlugs || []).forEach(push);

  // ② \u5206\u7c7b\u73af\u90bb\u5c45\uff1a\u786e\u5b9a\u6027\u5730\u4fdd\u8bc1\u5185\u94fe\u8986\u76d6\uff0c\u65e0\u5b64\u513f\u9875
  (categoryRingNeighbors.get(tool.slug) || []).forEach(push);

  // ③ \u53cd\u5411\u94fe\u63a5\uff1a\u8c01\u628a\u5f53\u524d\u5de5\u5177\u5217\u4e3a\u76f8\u5173\uff0c\u5c31\u4e92\u76f8\u94fe\u63a5\uff08\u53cc\u5411\uff09
  const backlinks = reverseRelatedIndex.get(tool.slug);
  if (backlinks) backlinks.forEach(push);

  // ④ \u76f8\u5173\u5ea6\u6253\u5206\u8865\u8db3\uff08\u542b\u540c\u7c7b\u4f18\u5148 + \u8de8\u7c7b\u5173\u952e\u8bcd\u91cd\u53e0\uff09
  if (picked.length < limit) {
    const scored = ALL_TOOLS.filter((t) => !seen.has(t.slug))
      .map((t) => ({ t, score: relatednessScore(tool, t) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.t.slug.localeCompare(b.t.slug));
    for (const { t } of scored) {
      if (picked.length >= limit) break;
      push(t.slug);
    }
  }

  return picked.slice(0, limit);
}
