export interface CategoryDef {
  key: string;
  name: { en: string; zh: string };
  description: { en: string; zh: string };
  icon: string;
  subdomain: string;
}

export const CATEGORIES: CategoryDef[] = [
  { key: "unit", name: { en: "Unit Converter", zh: "单位换算" }, description: { en: "Convert units of length, weight, temperature, speed, and more.", zh: "换算长度、重量、温度、速度等常见单位。" }, icon: "📐", subdomain: "unit" },
  { key: "image", name: { en: "Image Tools", zh: "图片工具" }, description: { en: "Compress, resize, crop, convert, and edit images online.", zh: "在线压缩、调整大小、裁剪、转换和编辑图片。" }, icon: "🖼️", subdomain: "image" },
  { key: "pdf", name: { en: "PDF Tools", zh: "PDF 工具" }, description: { en: "Merge, split, compress, convert, and edit PDF files.", zh: "合并、拆分、压缩、转换和编辑 PDF 文件。" }, icon: "📄", subdomain: "pdf" },
  { key: "audio", name: { en: "Audio Tools", zh: "音频工具" }, description: { en: "Convert, trim, merge, compress, and adjust audio files.", zh: "转换、裁剪、合并、压缩和调整音频文件。" }, icon: "🎧", subdomain: "audio" },
  { key: "calc", name: { en: "Calculators", zh: "计算器" }, description: { en: "Math, finance, health, date-time, and construction calculators.", zh: "数学、金融、健康、日期和建筑计算器。" }, icon: "🔢", subdomain: "calc" },
  { key: "data", name: { en: "Data Tools", zh: "数据工具" }, description: { en: "Format, convert, validate, and transform JSON, CSV, Excel, YAML, SQL.", zh: "格式化、转换、验证和操作 JSON、CSV、Excel、YAML、SQL。" }, icon: "📊", subdomain: "data" },
  { key: "qr", name: { en: "QR & Barcode", zh: "二维码与条码" }, description: { en: "Generate and scan QR codes, barcodes, and labels.", zh: "生成和扫描二维码、条码和标签。" }, icon: "📱", subdomain: "qr" },
  { key: "video", name: { en: "Video Tools", zh: "视频工具" }, description: { en: "Convert, trim, compress, resize, and edit video files.", zh: "转换、裁剪、压缩、调整和编辑视频文件。" }, icon: "📹", subdomain: "video" },
  { key: "web", name: { en: "Web Tools", zh: "网页工具" }, description: { en: "SEO, diagnostics, developer utilities, and web analysis.", zh: "SEO、诊断、开发者工具和网页分析。" }, icon: "🌐", subdomain: "web" },
];

export function getCategoryByKey(key: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.key === key);
}
