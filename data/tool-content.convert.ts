// 转换类工具内容（X-to-Y）—— 由内容工程并行填充
// 涵盖 pdf-to-word / json-to-csv / video-to-gif 等格式转换矩阵页
// 红线：每工具 intro 实质不同且点明本地处理；FAQ 首句自包含；中英双语；FAQ ≥5 条。
import type { ToolContent } from "./tool-content";

export const CONVERT_CONTENT: Record<string, ToolContent> = {
  "pdf-to-word": {
    privacyMode: "local",
    inputFormats: ["PDF"],
    outputFormats: ["DOCX"],
    relatedSlugs: ["pdf-to-text", "ocr-pdf", "word-to-pdf", "split-pdf", "merge-pdf"],
    description: { en: "Extract selectable text from a PDF into an editable DOCX. Choose how source pages are separated in Word.", zh: "提取 PDF 中可选中的文字，生成可编辑的 DOCX，并选择在 Word 中如何分隔原有页面。" },
    intro: {
      en: "PDF to Word reads the PDF's text layer and builds a new Word document from that text. It is useful for reusing the text of a report or handout. Images, table structure, columns, and styling do not carry over. Check reading order carefully for pages with multiple columns.",
      zh: "PDF 转 Word 会读取 PDF 的文字层，用提取出的文字新建 Word 文档，适合复用报告或讲义中的文字。原有图片、表格结构、分栏和样式不会保留。遇到多栏排版时，请仔细核对阅读顺序。",
    },
    howToSteps: [
      { en: "Try selecting a sentence in the original PDF. If it has selectable text, choose that PDF in the workspace.", zh: "先在原 PDF 中试着选中一句话。如果能选中文字，就在工作区选择该 PDF。" },
      { en: "Choose Page breaks to separate source pages or Continuous to keep the text together. Leave page headings on if you want to see which source page a passage came from.", zh: "选择「按页分页」分隔原页面，或用「连续内容」接续文字。要看出每段来自原文件哪一页，可保留页码标题。" },
      { en: "Select Convert to Word, download the DOCX, and check the reading order in your editor.", zh: "点击「转换为 Word」，下载 DOCX 后用编辑器检查文字顺序。" },
    ],
    faq: [
      { q: { en: "What should I do with an image-only scan?", zh: "如何处理只有图片的扫描件？" }, a: { en: "Use OCR PDF to recognize the text, then paste it into Word. If the scan already has a selectable text layer, PDF to Word can extract that layer directly.", zh: "先用 PDF OCR 工具识别文字，再把识别结果粘贴到 Word。如果扫描件已有可选中的文字层，PDF 转 Word 可以直接提取该文字层。" } },
      { q: { en: "Can I recover a table as an editable grid?", zh: "能恢复为可编辑的 Word 表格吗？" }, a: { en: "The tool exports the text it finds, so rebuild the rows and columns manually if you need a Word table.", zh: "工具只导出提取出的文字。需要在 Word 里编辑表格时，请手动重建行和列。" } },
    ],
  },

  "pdf-to-jpg": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["jpg"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-png", "pdf-to-image", "jpg-to-pdf", "pdf-to-word", "pdf-to-text"],
    intro: {
      en: "PDF to JPG renders each page of one PDF to a JPEG image in the browser using pdf.js and a canvas. Choose a resolution from 1x, 1.5x, 2x HD, or 3x and set JPG quality from 30% to 100%; every page is exported as <name>_page_N.jpg.\n\nThe tool always renders all pages; there is no page-range field and resolution is a render scale rather than a DPI value. Multiple page files can be downloaded individually or packed into a ZIP.",
      zh: "PDF 转 JPG 用 pdf.js 和 Canvas 在浏览器内把单个 PDF 的每一页渲染为 JPEG 图片。可选择 1x、1.5x、2x HD 或 3x 分辨率，并设置 30%–100% 的 JPG 质量；每页导出为 <文件名>_page_N.jpg。\n\n工具始终渲染全部页面，没有页码范围字段，分辨率是渲染倍率而不是 DPI 数值；多页文件可逐个下载或打包为 ZIP。",
    },
    howToSteps: [
      { en: "Choose one PDF and check its page count.", zh: "选择一个 PDF 并核对页数。" },
      { en: "Pick a resolution and JPG quality.", zh: "选择分辨率和 JPG 质量。" },
      { en: "Select Convert to JPG to render the pages, then download each image or the ZIP.", zh: "点击「转换为 JPG」渲染页面，再逐个或打包下载图片。" },
    ],
    useCases: [
      { en: "Exporting every page of a PDF as JPG images.", zh: "把 PDF 每一页导出为 JPG 图片。" },
      { en: "Rendering a higher-resolution copy with 2x HD or 3x.", zh: "使用 2x HD 或 3x 渲染更高分辨率副本。" },
      { en: "Converting a small PDF into images for review without uploading it.", zh: "本地把小型 PDF 转为图片供查看。" },
    ],
    features: [
      { en: "Four render scales: 1x, 1.5x, 2x HD, and 3x.", zh: "四档渲染倍率：1x、1.5x、2x HD 和 3x。" },
      { en: "JPG quality slider from 30% to 100%.", zh: "JPG 质量滑块范围为 30%–100%。" },
      { en: "Exports one JPG per page and offers ZIP download for multiple files.", zh: "每页导出一个 JPG，多文件可打包为 ZIP 下载。" },
    ],
    faq: [
      { q: { en: "Can I export only selected pages?", zh: "可以只导出部分页面吗？" }, a: { en: "No. Every page in the PDF is rendered; there is no page-range input.", zh: "不可以。PDF 每一页都会渲染，界面没有页码范围输入。" } },
      { q: { en: "Is resolution measured in DPI?", zh: "分辨率按 DPI 计算吗？" }, a: { en: "No. The buttons select a render scale of 1x, 1.5x, 2x HD, or 3x relative to the PDF page size.", zh: "不是。按钮选择的是相对 PDF 页面尺寸的 1x、1.5x、2x HD 或 3x 渲染倍率。" } },
      { q: { en: "Does JPG preserve transparency?", zh: "JPG 会保留透明区域吗？" }, a: { en: "No. JPG has no alpha channel, so transparent areas appear white. Use PDF to PNG if you need lossless output.", zh: "不会。JPG 没有透明通道，透明区域会显示为白色；如需无损输出请使用 PDF 转 PNG。" } },
    ],
  },

  "jpg-to-pdf": {
    privacyMode: "local",
    inputFormats: ["jpg", "jpeg", "png"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-jpg", "heic-to-pdf", "image-compress", "merge-pdf", "pdf-to-image"],
    intro: {
      en: "JPG to PDF places one or more JPG or PNG images into a single PDF locally. For each image, choose page size A4, Letter, or Original image dimensions, orientation Auto, Portrait, or Landscape, and margin None, Small, Medium, or Large.\n\nImages are added in selection order and can only be removed, not reordered. The tool scales an image down to fit the page without enlarging it and centers it in the available area. WebP is not accepted; the download is <name>.pdf for one image or images.pdf for several.",
      zh: "JPG 转 PDF 在本地把一张或多张 JPG、PNG 图片放入同一个 PDF。可为全部图片选择 A4、Letter 或原图尺寸页面，自动、竖向或横向方向，以及无、小、中或大边距。\n\n图片按选择顺序加入，只能移除不能拖动重排。工具会把图片缩小到适合页面而不放大，并在可用区域内居中。不接受 WebP；单张图片下载为 <文件名>.pdf，多张下载为 images.pdf。",
    },
    howToSteps: [
      { en: "Choose or drop one or more JPG/PNG images.", zh: "选择或拖入一张或多张 JPG/PNG 图片。" },
      { en: "Select page size, orientation, and margin for all images.", zh: "为全部图片选择页面尺寸、方向和边距。" },
      { en: "Select Create PDF and download the generated PDF.", zh: "点击「创建 PDF」并下载生成的 PDF。" },
    ],
    useCases: [
      { en: "Combining several scanned receipts into one PDF.", zh: "把几张扫描收据合并为一个 PDF。" },
      { en: "Placing a JPG photo on an A4 or Letter page with margins.", zh: "把 JPG 照片按 A4 或 Letter 带边距放入页面。" },
      { en: "Creating an original-size PDF page for a PNG image.", zh: "为 PNG 图片生成原图尺寸的 PDF 页面。" },
    ],
    features: [
      { en: "Accepts multiple JPG and PNG images and combines them into one PDF.", zh: "接受多张 JPG 和 PNG 图片并合并为一个 PDF。" },
      { en: "Page size A4, Letter, or Original image dimensions.", zh: "页面尺寸可选 A4、Letter 或原图尺寸。" },
      { en: "Orientation and four margin presets applied to every page.", zh: "方向与四档边距预设应用到每一页。" },
    ],
    faq: [
      { q: { en: "Can I use WebP images?", zh: "可以使用 WebP 图片吗？" }, a: { en: "No. Only JPG, JPEG, and PNG files are accepted.", zh: "不可以，只接受 JPG、JPEG 和 PNG 文件。" } },
      { q: { en: "Can I reorder the images after adding them?", zh: "加入图片后可以重排顺序吗？" }, a: { en: "No. Images stay in the order added; you can remove an image but there are no move-up or move-down controls.", zh: "不可以。图片按加入顺序排列，可移除但不能上移或下移。" } },
      { q: { en: "Will a small image be stretched to fill the page?", zh: "小图会被拉伸填满页面吗？" }, a: { en: "No. The image is scaled down to fit when needed and never enlarged; it is centered within the page margins.", zh: "不会。图片只在需要时缩小以适应页面，不会被放大，并在页边距内居中。" } },
    ],
  },

  "pdf-to-png": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["png"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-jpg", "pdf-to-image", "jpg-to-pdf", "pdf-to-word", "image-base64"],
    intro: {
      en: "PDF to PNG renders every page of one PDF to a lossless PNG image locally with pdf.js and a canvas. Choose a resolution from 1x, 1.5x, 2x HD, or 3x; each page is saved as <name>_page_N.png.\n\nPNG output has no quality slider. All pages are rendered with no page-range option, and multiple images can be downloaded individually or as a ZIP. PNG keeps sharp text and line art without JPEG compression artifacts.",
      zh: "PDF 转 PNG 用 pdf.js 和 Canvas 在本地把单个 PDF 的每一页渲染为无损 PNG 图片。可选择 1x、1.5x、2x HD 或 3x 分辨率；每页保存为 <文件名>_page_N.png。\n\nPNG 没有质量滑块。工具渲染全部页面，没有范围选择；多张图片可逐个下载或打包为 ZIP。PNG 能保留清晰文字和线条，不会产生 JPEG 压缩伪影。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Pick a resolution: 1x, 1.5x, 2x HD, or 3x.", zh: "选择分辨率：1x、1.5x、2x HD 或 3x。" },
      { en: "Select Convert to PNG and download individual images or the ZIP.", zh: "点击「转换为 PNG」，逐个下载或打包下载。" },
    ],
    useCases: [
      { en: "Rendering text-heavy PDF pages as crisp PNG images.", zh: "把文字较多的 PDF 页面渲染为清晰 PNG 图片。" },
      { en: "Exporting every page at 2x HD for a slide or document.", zh: "以 2x HD 导出全部页面用于演示或文档。" },
      { en: "Converting a PDF to images without sending it to a server.", zh: "不上传服务器即可把 PDF 转为图片。" },
    ],
    features: [
      { en: "Lossless PNG output for every PDF page.", zh: "为每个 PDF 页面输出无损 PNG。" },
      { en: "Four render scale options from 1x to 3x.", zh: "提供 1x 到 3x 四档渲染倍率。" },
      { en: "Per-page PNG files with ZIP download for multiple pages.", zh: "每页生成 PNG，多页可打包 ZIP 下载。" },
    ],
    faq: [
      { q: { en: "Can I choose only certain pages?", zh: "可以选择部分页面吗？" }, a: { en: "No. The whole PDF is rendered; there is no page-range field.", zh: "不可以。工具渲染整个 PDF，没有页码范围字段。" } },
      { q: { en: "Is there a PNG quality setting?", zh: "有 PNG 质量设置吗？" }, a: { en: "No. PNG is lossless, so only the render scale controls output size and detail.", zh: "没有。PNG 为无损格式，只有渲染倍率会影响输出尺寸和细节。" } },
      { q: { en: "Are the images large?", zh: "生成的图片会很大吗？" }, a: { en: "PNG stores pixels losslessly, so 2x HD or 3x pages can be much larger than JPG output. Choose a lower scale if size matters.", zh: "PNG 无损保存像素，因此 2x HD 或 3x 页面可能远大于 JPG；若在意体积可选择较低倍率。" } },
    ],
  },

  "pdf-to-image": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["jpg", "png"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-jpg", "pdf-to-png", "jpg-to-pdf", "pdf-to-word", "image-compress"],
    intro: {
      en: "PDF to Image renders every page of one PDF to JPG or PNG. Pick the output format, a resolution from 1x to 3x, and for JPG a quality value from 30% to 100%; each page is exported as <name>_page_N.jpg or .png.\n\nOnly JPG and PNG are offered; WebP is not available. All pages are rendered with no page-range option, and multiple images can be downloaded individually or as a ZIP.",
      zh: "PDF 转图片把单个 PDF 的每一页渲染为 JPG 或 PNG。可选择输出格式、1x 到 3x 的分辨率，以及 JPG 的 30%–100% 质量；每页导出为 <文件名>_page_N.jpg 或 .png。\n\n工具只提供 JPG 与 PNG，不支持 WebP。所有页面都会渲染，没有范围选项；多张图片可逐个下载或打包为 ZIP。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Choose JPG or PNG, a resolution, and JPG quality if applicable.", zh: "选择 JPG 或 PNG、分辨率，并在需要时设置 JPG 质量。" },
      { en: "Select Convert and download the images individually or as a ZIP.", zh: "点击转换，逐个下载图片或打包为 ZIP。" },
    ],
    useCases: [
      { en: "Choosing JPG for smaller photo-like pages or PNG for sharp text.", zh: "照片型页面选较小 JPG，文字页面选清晰 PNG。" },
      { en: "Rendering all pages of a PDF for review.", zh: "渲染 PDF 全部页面供查看。" },
      { en: "Producing a 2x HD or 3x image set locally.", zh: "在本地生成 2x HD 或 3x 图片集。" },
    ],
    features: [
      { en: "Two output formats in one workspace: JPG and PNG.", zh: "同一工作区提供 JPG 与 PNG 两种输出格式。" },
      { en: "Shared render-scale buttons and a JPG-only quality slider.", zh: "共用渲染倍率按钮，JPG 额外提供质量滑块。" },
      { en: "Per-page images with individual or ZIP download.", zh: "每页生成图片，支持单个或 ZIP 下载。" },
    ],
    faq: [
      { q: { en: "Can I export WebP images?", zh: "可以导出 WebP 图片吗？" }, a: { en: "No. The format buttons are JPG and PNG only.", zh: "不可以。格式按钮只有 JPG 和 PNG。" } },
      { q: { en: "Does quality apply to PNG?", zh: "质量设置对 PNG 生效吗？" }, a: { en: "No. The quality slider appears only for JPG; PNG output is lossless.", zh: "不生效。质量滑块只在选择 JPG 时显示；PNG 为无损输出。" } },
      { q: { en: "Can I convert only a page range?", zh: "可以只转换某一页范围吗？" }, a: { en: "No. Every page is exported; there is no page-range control.", zh: "不可以。工具导出全部页面，没有范围控件。" } },
    ],
  },

  "pdf-to-text": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["txt"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-word", "pdf-to-excel", "json-to-csv", "csv-to-json", "word-to-pdf"],
    intro: {
      en: "PDF to Text extracts selectable text from every page of one PDF locally using pdf.js. The extracted text appears in a READ ONLY preview with Copy text and Download TXT actions, and the file is saved as <name>.txt.\n\nThe only option is a checkbox that inserts a page-break marker between pages; when cleared, pages are separated by a blank line. There is no OCR, no per-page file export, and scanned image-only PDFs may yield little or no text.",
      zh: "PDF 转文本用 pdf.js 在本地提取单个 PDF 每一页的可选择文字。结果会显示在只读预览框中，并提供「复制文本」「下载 TXT」操作，文件名为 <文件名>.txt。\n\n唯一选项是「在页面之间插入分页标记」复选框；取消勾选后页面之间用空行分隔。工具不含 OCR、不按页导出文件，扫描图片型 PDF 可能提取不到文字。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Keep or clear the page-break marker checkbox.", zh: "按需保留或取消「在页面之间插入分页标记」。" },
      { en: "Select Extract Text, then copy the preview or download the TXT file.", zh: "点击「提取文本」，然后复制预览内容或下载 TXT。" },
    ],
    useCases: [
      { en: "Copying readable text out of a born-digital PDF.", zh: "从含文字层的 PDF 复制可读文本。" },
      { en: "Downloading extracted text as a plain .txt file.", zh: "把提取的文字下载为纯 .txt 文件。" },
      { en: "Separating pages with a visible page-break marker.", zh: "用可见的分页标记区分页面。" },
    ],
    features: [
      { en: "Extracts selectable text page by page from one PDF.", zh: "逐页提取单个 PDF 的可选择文字。" },
      { en: "Optional page-break markers between pages.", zh: "可选在页面之间插入分页标记。" },
      { en: "Provides Copy text and Download TXT actions after extraction.", zh: "提取后提供复制文本与下载 TXT 操作。" },
    ],
    faq: [
      { q: { en: "Can it read scanned PDFs?", zh: "能读取扫描版 PDF 吗？" }, a: { en: "It reads only an existing selectable text layer. Use OCR PDF for scanned image-only pages.", zh: "只能读取已有的可选择文字层；扫描图片型页面请使用 OCR PDF。" } },
      { q: { en: "Can I get one TXT file per page?", zh: "可以每页导出一个 TXT 文件吗？" }, a: { en: "No. All pages are combined into one .txt download; only the page-break marker can separate them in the text.", zh: "不可以。所有页面合并为一个 .txt；只能用分页标记在文本中区分页面。" } },
      { q: { en: "What does the page-break checkbox change?", zh: "分页标记复选框有什么作用？" }, a: { en: "When checked, pages are joined with a visible Page Break marker; when unchecked, they are separated by a blank line.", zh: "勾选时页面之间会插入可见的 Page Break 标记；取消后仅用空行分隔。" } },
    ],
  },

  "word-to-pdf": {
    privacyMode: "local",
    inputFormats: ["docx", "doc"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-word", "excel-to-pdf", "html-to-pdf", "markdown-to-pdf", "compress-pdf"],
    intro: {
      en: "Word to PDF extracts readable text from a Word document and creates a clean, text-based PDF locally. Choose A4 or Letter page size and narrow, medium, or wide margins; the output is named after the source file with a .pdf extension.\n\nFormatting such as headings, columns, tables, images, hyperlinks, comments, and styles is not preserved. The file picker accepts .doc and .docx, but text extraction targets modern Word documents, so use .docx when possible.",
      zh: "Word 转 PDF 在本地提取 Word 文档中的可读文本并生成清晰的文本型 PDF。可选择 A4 或 Letter 页面，以及窄、中、宽边距；输出以源文件名加 .pdf 命名。\n\n标题样式、分栏、表格、图片、超链接、批注和样式不会保留。文件选择器接受 .doc 与 .docx，但文本提取面向现代 Word 文档，建议尽量使用 .docx。",
    },
    howToSteps: [
      { en: "Choose one Word document (.docx preferred).", zh: "选择一个 Word 文档（建议 .docx）。" },
      { en: "Choose A4 or Letter and a margin preset.", zh: "选择 A4 或 Letter 以及边距预设。" },
      { en: "Select Convert Word to PDF and download the generated PDF.", zh: "点击「Word 转 PDF」并下载生成的 PDF。" },
    ],
    useCases: [
      { en: "Getting a printable PDF of a text-only Word document.", zh: "把纯文本 Word 文档转为可打印 PDF。" },
      { en: "Archiving the readable text of a draft as a PDF.", zh: "把草稿的可读文本归档为 PDF。" },
      { en: "Converting a .docx locally without uploading it.", zh: "不上传即可在本地转换 .docx。" },
    ],
    features: [
      { en: "Extracts readable Word text and builds a text-based PDF locally.", zh: "在本地提取 Word 可读文本并生成文本型 PDF。" },
      { en: "A4 or Letter page size with three margin presets.", zh: "支持 A4 或 Letter 及三档边距预设。" },
      { en: "No upload; the output uses the source file name with .pdf.", zh: "不上传文件；输出沿用源文件名并改为 .pdf。" },
    ],
    faq: [
      { q: { en: "Will the PDF look identical to my Word document?", zh: "PDF 会与 Word 文档外观完全一致吗？" }, a: { en: "No. The converter extracts readable text only. Complex layout, images, tables, colors, and comments are not preserved.", zh: "不会。工具只提取可读文本，不保留复杂排版、图片、表格、颜色和批注。" } },
      { q: { en: "Does it support legacy .doc files?", zh: "支持旧式 .doc 文件吗？" }, a: { en: "The picker accepts .doc and .docx, but text extraction is designed for modern Word content; a legacy .doc may fail to parse. Save it as .docx first if possible.", zh: "选择器接受 .doc 与 .docx，但文本提取面向现代 Word 内容，旧式 .doc 可能无法解析；建议先另存为 .docx。" } },
      { q: { en: "Can I preview the PDF before downloading?", zh: "下载前可以预览 PDF 吗？" }, a: { en: "No. The result panel offers the download after conversion, without a document preview.", zh: "不可以。结果面板在转换后提供下载，没有文档预览。" } },
    ],
  },

  "excel-to-pdf": {
    privacyMode: "local",
    inputFormats: ["xlsx"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["excel-to-csv", "excel-to-json", "csv-to-excel", "word-to-pdf", "pdf-to-excel"],
    intro: {
      en: "Excel to PDF converts the first worksheet of an .xlsx workbook into a readable text-table PDF locally. Rows are joined with vertical bars under a \"First worksheet\" heading; you can choose A4 or Letter, narrow/medium/wide margins, and whether to keep empty rows.\n\nThere is no sheet picker, orientation, fit-to-width scaling, chart or image rendering, cell styling, or formula recalculation. Use an .xlsx file; legacy .xls workbooks are not parsed. The output is named after the source file with .pdf.",
      zh: "Excel 转 PDF 在本地把 .xlsx 工作簿的第一张工作表转换为可读文本表格 PDF。各行以竖线分隔，并带有 \"First worksheet\" 标题；可选择 A4 或 Letter、窄/中/宽边距，以及是否保留空行。\n\n工具没有工作表选择、方向、适应页宽、图表或图片渲染、单元格样式或公式重算；请使用 .xlsx 文件，旧式 .xls 无法解析。输出以源文件名加 .pdf 命名。",
    },
    howToSteps: [
      { en: "Choose one .xlsx workbook.", zh: "选择一个 .xlsx 工作簿。" },
      { en: "Choose page size, margins, and whether to keep empty rows.", zh: "选择页面尺寸、边距以及是否保留空行。" },
      { en: "Select Convert Excel to PDF and download the generated PDF.", zh: "点击「Excel 转 PDF」并下载生成的 PDF。" },
    ],
    useCases: [
      { en: "Turning the first sheet of a simple .xlsx table into a printable PDF.", zh: "把简单 .xlsx 的首张表转为可打印 PDF。" },
      { en: "Exporting rows as a text table with vertical-bar separators.", zh: "把行导出为竖线分隔的文本表格。" },
      { en: "Creating a local PDF copy without uploading a workbook.", zh: "不上传工作簿即可在本地生成 PDF 副本。" },
    ],
    features: [
      { en: "Exports the first .xlsx worksheet as a text-table PDF.", zh: "把 .xlsx 第一张工作表导出为文本表格 PDF。" },
      { en: "A4 or Letter page sizes and three margin presets.", zh: "支持 A4 或 Letter 页面及三档边距。" },
      { en: "Optional inclusion of empty rows from the first worksheet.", zh: "可选是否保留第一张工作表中的空行。" },
    ],
    faq: [
      { q: { en: "Are cell colors and borders preserved?", zh: "会保留单元格颜色和边框吗？" }, a: { en: "No. The converter builds a plain-text table PDF; cell styling, fonts, and gridlines are not rendered.", zh: "不会。工具生成纯文本表格 PDF，不渲染单元格样式、字体或网格线。" } },
      { q: { en: "Can I convert multiple worksheets?", zh: "可以转换多个工作表吗？" }, a: { en: "No. Only the first worksheet is read and exported.", zh: "不可以。工具只读取并导出第一张工作表。" } },
      { q: { en: "Does it accept .xls or .csv files?", zh: "接受 .xls 或 .csv 文件吗？" }, a: { en: "No. The parser expects an .xlsx workbook; legacy .xls and CSV files are not supported.", zh: "不支持。解析器只处理 .xlsx 工作簿，不支持旧式 .xls 与 CSV 文件。" } },
    ],
  },

  "pdf-to-ppt": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pptx"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-word", "pdf-to-image", "pdf-to-jpg", "pdf-to-excel", "word-to-pdf"],
    intro: {
      en: "PDF to PowerPoint creates a text-based PPTX deck with one slide per PDF page. Choose a slide title prefix (default \"PDF Page\"); each slide gets a title such as PDF Page 1 and up to ten lines of extracted text.\n\nThis tool does not reproduce the original visual layout, images, colors, animations, or slide size choice; the deck uses a fixed 16:9 layout with text boxes. It extracts selectable text only, so scanned pages may produce little text. The download is <name>.pptx.",
      zh: "PDF 转 PowerPoint 生成文本型 PPTX，每个 PDF 页面对应一张幻灯片。可设置幻灯片标题前缀（默认 \"PDF Page\"）；每页幻灯片标题为 PDF Page 1 之类，并包含最多十行提取文字。\n\n工具不还原原始视觉排版、图片、颜色、动画，也不提供幻灯片尺寸选择；生成的演示文稿使用固定 16:9 布局和文本框。它只提取可选择文字，扫描页可能内容很少。下载文件为 <文件名>.pptx。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Optionally edit the slide title prefix.", zh: "按需修改幻灯片标题前缀。" },
      { en: "Select Convert to PowerPoint and download the .pptx.", zh: "点击「转换为 PowerPoint」并下载 .pptx。" },
    ],
    useCases: [
      { en: "Creating one simple text slide per PDF page.", zh: "为每个 PDF 页面生成一张简单文字幻灯片。" },
      { en: "Giving each slide a custom title prefix such as Chapter.", zh: "为每张幻灯片设置自定义标题前缀。" },
      { en: "Converting a text-based PDF into a basic editable deck locally.", zh: "在本地把文字型 PDF 转为基础的演示文稿。" },
    ],
    features: [
      { en: "One slide per PDF page in a text-based PPTX.", zh: "每个 PDF 页面生成一张文本型 PPTX 幻灯片。" },
      { en: "Configurable slide title prefix.", zh: "可配置幻灯片标题前缀。" },
      { en: "Local conversion with a download named after the source PDF.", zh: "本地转换，下载文件按源 PDF 命名。" },
    ],
    faq: [
      { q: { en: "Are images or layout copied from the PDF?", zh: "会复制 PDF 中的图片或排版吗？" }, a: { en: "No. The output is text-only; images, colors, and positions are not carried over.", zh: "不会。输出只包含文字，不复制图片、颜色或位置。" } },
      { q: { en: "Can I choose 16:9 or 4:3 slides?", zh: "可以选择 16:9 或 4:3 幻灯片吗？" }, a: { en: "No. The generated presentation uses a fixed 16:9 slide size.", zh: "不可以。生成的演示文稿固定使用 16:9 尺寸。" } },
      { q: { en: "How much text fits on each slide?", zh: "每张幻灯片放多少文字？" }, a: { en: "Up to ten lines or sentences from the page, each capped at 220 characters, in a text box.", zh: "每页最多提取十行或十个句子，每行最多 220 字符，放入文本框中。" } },
    ],
  },

  "pdf-to-excel": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["xlsx"],
    maxFileSize: "100MB",
    relatedSlugs: ["excel-to-pdf", "excel-to-csv", "excel-to-json", "csv-to-excel", "pdf-to-word"],
    intro: {
      en: "PDF to Excel extracts selectable PDF text into a single-sheet .xlsx workbook. Choose whether each page becomes one workbook row or each line becomes its own row; the sheet is named PDF Text with Page, Line, and Text columns.\n\nThe tool does not detect table structures, merge pages, or create formulas; pages with no extractable text receive a placeholder line. The download is <name>.xlsx and runs entirely in the browser.",
      zh: "PDF 转 Excel 把 PDF 可选择文字提取到单表 .xlsx 工作簿。可选择每个 PDF 页面写成一行，或每行文字写成一行；工作表名为 PDF Text，列为 Page、Line、Text。\n\n工具不识别表格结构、不合并跨页表格，也不生成公式；无可提取文字的页面会写入占位文本。下载文件为 <文件名>.xlsx，全程在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Choose One row per line or One row per page.", zh: "选择「每行一条」或「每页一条」。" },
      { en: "Select Convert to Excel and download the .xlsx.", zh: "点击「转换为 Excel」并下载 .xlsx。" },
    ],
    useCases: [
      { en: "Listing each extracted PDF line with page and line numbers.", zh: "按页码和行号列出提取的每行文字。" },
      { en: "Putting one flattened text block per PDF page into a workbook.", zh: "把每页文本块写成一行工作簿记录。" },
      { en: "Reviewing selectable PDF text in spreadsheet cells locally.", zh: "在本地把可选择 PDF 文本放入表格单元格查看。" },
    ],
    features: [
      { en: "Creates one PDF Text sheet with Page, Line, and Text columns.", zh: "生成包含 Page、Line、Text 列的 PDF Text 工作表。" },
      { en: "Two row modes: one row per line or one row per page.", zh: "两种行模式：每行一条或每页一条。" },
      { en: "Runs locally and downloads a single .xlsx file.", zh: "本地运行并下载单个 .xlsx 文件。" },
    ],
    faq: [
      { q: { en: "Does it detect real tables or columns?", zh: "会识别真实表格或列结构吗？" }, a: { en: "No. It only places extracted text lines into Page, Line, and Text columns; table reconstruction and column alignment are not performed.", zh: "不会。工具只把提取的文字行放入 Page、Line、Text 列，不重建表格或对齐列。" } },
      { q: { en: "Can it export CSV instead of XLSX?", zh: "可以导出 CSV 而不是 XLSX 吗？" }, a: { en: "No. The only output is a single-sheet .xlsx workbook.", zh: "不可以。唯一输出是单表 .xlsx 工作簿。" } },
      { q: { en: "What happens with a scanned page?", zh: "扫描页面会怎样？" }, a: { en: "A page with no selectable text is exported with the placeholder [No extractable text on this page]. Use OCR PDF first if you need to recognize scanned text.", zh: "没有可选择文字的页面会导出占位文本 [No extractable text on this page]；如需识别扫描文字，请先用 OCR PDF。" } },
    ],
  },

  "html-to-pdf": {
    privacyMode: "local",
    inputFormats: ["html", "htm"],
    outputFormats: ["pdf"],
    relatedSlugs: ["markdown-to-pdf", "word-to-pdf", "html-to-pdf", "pdf-to-text", "edit-pdf"],
    intro: {
      en: "ToolConv's HTML to PDF tool converts an uploaded .html/.htm file or pasted HTML markup into a plain-text PDF entirely in your browser. It removes script and style blocks and HTML tags, turns block endings and <br> into line breaks, keeps list items as \"- \" bullets, decodes HTML entities, and wraps the resulting text into paginated pages using built-in PDF fonts. It is a text extraction-style converter, not a browser print renderer: CSS layout (flexbox, grid, @page rules, backgrounds, custom fonts), images, table formatting, and clickable links are not preserved. Use it when you mainly need the readable text of an HTML document in a printable PDF. Pick A4 or Letter page size and narrow, medium, or wide margins; no URL is fetched and nothing is uploaded to a server.",
      zh: "ToolConv 的 HTML 转 PDF 工具会在浏览器内把上传的 .html/.htm 文件或粘贴的 HTML 标记转换为纯文本型 PDF。它会移除 script 与 style 块及 HTML 标签，把块级元素结束与 <br> 转换为换行，把列表项保留为“- ”项目符号，解码 HTML 实体，再用内置 PDF 字体把文本自动换行并分页。它属于文本提取式转换器，而不是浏览器打印渲染器：CSS 布局（flexbox、grid、@page 规则、背景、自定义字体）、图片、表格排版与可点击链接都不会保留。当你主要需要 HTML 文档的可读文本并保存为可打印 PDF 时，这个工具很合适。可选择 A4 或 Letter 页面尺寸以及窄/中/宽页边距；不会抓取 URL，也不会上传到服务器。",
    },
    howToSteps: [
      { en: "Upload an .html/.htm file or paste raw HTML into the editor.", zh: "上传 .html/.htm 文件，或把原始 HTML 粘贴到编辑器。" },
      { en: "Choose the page size (A4 or Letter) and margin preset (narrow, medium, or wide).", zh: "选择页面尺寸（A4 或 Letter）与页边距预设（窄、中、宽）。" },
      { en: "Select Create PDF to strip tags and build the plain-text PDF in your browser.", zh: "点击「创建 PDF」，在浏览器内移除标签并生成纯文本 PDF。" },
      { en: "Download the generated PDF.", zh: "下载生成的 PDF。" },
    ],
    useCases: [
      { en: "Archiving the readable text of an HTML document as a printable PDF.", zh: "把 HTML 文档的可读文本归档为可打印 PDF。" },
      { en: "Turning a pasted HTML snippet into a clean text PDF for review or proofreading.", zh: "把粘贴的 HTML 片段转为干净的文本 PDF 用于评审或校对。" },
      { en: "Producing a plain-text PDF from HTML notes where visual layout is not important.", zh: "从 HTML 笔记生成纯文本 PDF，无需保留视觉排版。" },
      { en: "Extracting readable content from an HTML invoice or report before sharing.", zh: "在分享前从 HTML 发票或报告中提取可读文本内容。" },
    ],
    features: [
      { en: "Runs locally in your browser — HTML content is never uploaded.", zh: "在浏览器本地运行——HTML 内容不会上传。" },
      { en: "Removes script/style blocks and tags, decodes entities, and keeps list items as \"- \" bullets.", zh: "移除 script/style 块与标签，解码 HTML 实体，并把列表项保留为“- ”项目符号。" },
      { en: "A4 or Letter page size with narrow, medium, or wide margins.", zh: "支持 A4 或 Letter 页面尺寸，以及窄、中、宽页边距。" },
      { en: "Outputs a text-based PDF; CSS layout, images, and clickable links are not reproduced.", zh: "输出文本型 PDF；不会还原 CSS 布局、图片或可点击链接。" },
    ],
    faq: [
      { q: { en: "Can I convert a live website by URL?", zh: "能通过 URL 转换在线网站吗？" }, a: { en: "No. The tool does not fetch URLs. Open the page in your browser, save it as HTML (or copy its markup), then upload the file or paste the HTML into the editor.", zh: "不能。本工具不抓取 URL。请在浏览器中打开页面，另存为 HTML（或复制其标记），再上传文件或把 HTML 粘贴到编辑器。" } },
      { q: { en: "Is my HTML content uploaded?", zh: "我的 HTML 内容会上传吗？" }, a: { en: "No. Stripping tags and building the PDF happen entirely in your browser; nothing is sent to a server.", zh: "不会。移除标签与生成 PDF 全部在浏览器内完成，不会发送到服务器。" } },
      { q: { en: "Will my CSS layout, images, or links be preserved?", zh: "我的 CSS 布局、图片或链接会保留吗？" }, a: { en: "No. The converter extracts text: CSS layout, colors, backgrounds, images, table structure, custom fonts, and clickable hyperlinks are not reproduced. Block endings become line breaks, line breaks become new lines, and list items become \"- \" lines. For visual fidelity, print the page from your browser instead.", zh: "不会。本转换器只提取文本：CSS 布局、颜色、背景、图片、表格结构、自定义字体与可点击超链接都不会还原。块级元素结束会变成换行，<br> 变成新行，列表项变成“- ”行。若需保留视觉版式，请直接在浏览器中打印页面。" } },
      { q: { en: "What page sizes and margins are available?", zh: "支持哪些页面尺寸和页边距？" }, a: { en: "A4 and Letter page sizes, each with narrow, medium, or wide margins. Headers, footers, and page numbers are not available.", zh: "支持 A4 与 Letter 页面尺寸，各提供窄、中、宽三档页边距。不支持页眉、页脚或页码。" } },
      { q: { en: "Which HTML elements are stripped or converted?", zh: "哪些 HTML 元素会被移除或转换？" }, a: { en: "Script and style blocks are removed entirely. Other tags are stripped, while </h1>–</h6>, </p>, </div>, </section>, </article>, </header>, </footer>, </table>, </tr>, </blockquote>, </pre>, </ul>, </ol>, and <br> produce line breaks; <li> becomes a \"- \" bullet; HTML entities such as &amp; are decoded and whitespace is collapsed.", zh: "script 与 style 块会被整体移除；其它标签会被去掉，而 </h1>–</h6>、</p>、</div>、</section>、</article>、</header>、</footer>、</table>、</tr>、</blockquote>、</pre>、</ul>、</ol> 与 <br> 会转换为换行；<li> 变为“- ”项目符号；&amp; 等 HTML 实体会被解码，连续空白会被合并。" } },
    ],
  },
  "markdown-to-pdf": {
    privacyMode: "local",
    inputFormats: ["md", "markdown", "txt"],
    outputFormats: ["pdf"],
    relatedSlugs: ["html-to-pdf", "word-to-pdf", "pdf-to-text", "markdown-to-pdf", "edit-pdf"],
    intro: {
      en: "ToolConv's Markdown to PDF tool converts an uploaded .md/.markdown file or pasted Markdown into a plain-text PDF entirely in your browser. It simplifies Markdown into readable text lines — heading markers are removed, bullet and numbered list markers become \"- \" lines, blockquotes are prefixed with \"| \", image syntax is replaced by its alt text, links keep their label text, emphasis markers are stripped, and fenced code blocks become indented monospace lines — then wraps and paginates the text using built-in PDF fonts. It is not a styled Markdown renderer: themes, syntax highlighting, rendered tables, embedded images, and clickable links are not produced. Choose A4 or Letter page size and narrow, medium, or wide margins; your Markdown is never uploaded.",
      zh: "ToolConv 的 Markdown 转 PDF 工具会在浏览器内把上传的 .md/.markdown 文件或粘贴的 Markdown 转换为纯文本型 PDF。它把 Markdown 化简为可读文本行——移除标题标记，把无序与有序列表标记变为“- ”行，引用前加“| ”，图片语法替换为其替代文本，链接保留标签文字，移除强调标记，围栏代码块转为缩进的等宽文本行——再用内置 PDF 字体自动换行并分页。它不是带样式渲染的 Markdown 渲染器：不会生成主题、语法高亮、排版后的表格、嵌入图片或可点击链接。可选择 A4 或 Letter 页面尺寸以及窄/中/宽页边距；Markdown 内容不会上传。",
    },
    howToSteps: [
      { en: "Upload a .md/.markdown file or paste Markdown into the editor.", zh: "上传 .md/.markdown 文件或把 Markdown 粘贴到编辑器。" },
      { en: "Choose the page size (A4 or Letter) and margin preset (narrow, medium, or wide).", zh: "选择页面尺寸（A4 或 Letter）与页边距预设（窄、中、宽）。" },
      { en: "Select Create PDF to convert the Markdown to plain text and build the PDF in your browser.", zh: "点击「创建 PDF」，在浏览器内把 Markdown 转为纯文本并生成 PDF。" },
      { en: "Download the generated PDF.", zh: "下载生成的 PDF。" },
    ],
    useCases: [
      { en: "Producing a printable plain-text PDF from a project README or Markdown spec.", zh: "把项目 README 或 Markdown 规格转为可打印的纯文本 PDF。" },
      { en: "Turning a Markdown essay draft into text pages for proofreading.", zh: "把 Markdown 文章草稿转为文本页用于校对。" },
      { en: "Archiving internal notes written in Markdown as a fixed PDF.", zh: "把 Markdown 写成的内部笔记归档为固定 PDF。" },
      { en: "Making a handout from a Markdown outline when styling is not required.", zh: "无需样式排版时，从 Markdown 提纲生成讲义。" },
    ],
    features: [
      { en: "Runs locally in your browser — Markdown content is never uploaded.", zh: "在浏览器本地运行——Markdown 内容不会上传。" },
      { en: "Simplifies headings, lists, blockquotes, links, images, emphasis, and fenced code into readable text lines.", zh: "把标题、列表、引用、链接、图片、强调与围栏代码简化为可读文本行。" },
      { en: "A4 or Letter page size with narrow, medium, or wide margins.", zh: "支持 A4 或 Letter 页面尺寸，以及窄、中、宽页边距。" },
      { en: "Outputs a text-based PDF; themes, syntax highlighting, rendered tables, images, and clickable links are not produced.", zh: "输出文本型 PDF；不生成主题、语法高亮、排版表格、图片或可点击链接。" },
    ],
    faq: [
      { q: { en: "Is my Markdown uploaded?", zh: "我的 Markdown 会上传吗？" }, a: { en: "No. Converting Markdown to text and building the PDF happen entirely in your browser; nothing is sent to a server.", zh: "不会。Markdown 转文本与生成 PDF 全部在浏览器内完成，不会发送到服务器。" } },
      { q: { en: "Does it render Markdown styling like a dedicated Markdown editor?", zh: "它会像专门的 Markdown 编辑器那样渲染样式吗？" }, a: { en: "No. This converter produces a plain-text PDF: it strips heading and emphasis markers, converts list markers to \"- \" lines and blockquotes to \"| \" lines, and renders fenced code blocks as indented monospace lines. Themes, syntax highlighting, page-break control, and styled tables are not available.", zh: "不会。本转换器输出纯文本 PDF：它会去掉标题与强调标记，把列表标记转为“- ”行、引用转为“| ”行，并把围栏代码块渲染为缩进的等宽文本行。不提供主题、语法高亮、分页控制或带样式的表格。" } },
      { q: { en: "Are images or links rendered in the PDF?", zh: "PDF 中会渲染图片或链接吗？" }, a: { en: "Images are not embedded — Markdown image syntax is replaced by its alt text. Links keep only their label text and are not clickable in the PDF.", zh: "图片不会被嵌入——Markdown 图片语法会替换为其替代文本。链接只保留标签文字，在 PDF 中不可点击。" } },
      { q: { en: "Are tables and task lists supported?", zh: "支持表格与任务列表吗？" }, a: { en: "Table rows remain as plain text lines without column formatting, and task-list markers are kept as plain list lines rather than interactive checkboxes. For styled tables, export from another tool instead.", zh: "表格行会保留为普通文本行，不做列排版；任务列表标记会作为普通列表行保留，而不是可交互复选框。若需带样式的表格，请改用其它工具导出。" } },
      { q: { en: "What page sizes and margins are available?", zh: "支持哪些页面尺寸和页边距？" }, a: { en: "A4 and Letter page sizes, each with narrow, medium, or wide margins. Headers, footers, and page numbers are not available.", zh: "支持 A4 与 Letter 页面尺寸，各提供窄、中、宽三档页边距。不支持页眉、页脚或页码。" } },
    ],
  },
  "heic-to-pdf": {
    privacyMode: "local",
    inputFormats: ["heic", "heif"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["jpg-to-pdf", "pdf-to-jpg", "image-compress", "merge-pdf", "pdf-to-image"],
    intro: {
      en: "HEIC to PDF decodes HEIC and HEIF photos in the browser and places them into one PDF. Choose page size A4, Letter, or Original image size, orientation Auto, Portrait, or Landscape, and margin None, Small, Medium, or Large.\n\nFiles are added in selection order and can be removed but not reordered. Decoding depends on the browser's HEIC support; if a browser cannot read a file, export it as JPG first. The tool does not downscale or edit the decoded images, and multi-image HEIF sequences are not split into pages. One photo downloads as <name>.pdf; several download as heic-images.pdf.",
      zh: "HEIC 转 PDF 在浏览器内解码 HEIC/HEIF 照片并放入一个 PDF。可选择 A4、Letter 或原图尺寸，自动、竖向或横向方向，以及无、小、中或大边距。\n\n文件按选择顺序加入，只能移除不能重排。解码依赖浏览器对 HEIC 的支持；若浏览器无法读取某文件，请先导出为 JPG。工具不会缩放或编辑解码后的图片，也不会把多图 HEIF 序列拆成页。单张照片下载为 <文件名>.pdf，多张下载为 heic-images.pdf。",
    },
    howToSteps: [
      { en: "Choose or drop one or more HEIC/HEIF images.", zh: "选择或拖入一张或多张 HEIC/HEIF 图片。" },
      { en: "Choose page size, orientation, and margin.", zh: "选择页面尺寸、方向和边距。" },
      { en: "Select Convert HEIC to PDF and download the PDF.", zh: "点击「HEIC 转 PDF」并下载 PDF。" },
    ],
    useCases: [
      { en: "Turning iPhone HEIC photos into a PDF that opens on other devices.", zh: "把 iPhone HEIC 照片转为其他设备可打开的 PDF。" },
      { en: "Combining several HEIC images into one PDF locally.", zh: "在本地把多张 HEIC 图片合并为一个 PDF。" },
      { en: "Placing HEIC photos on A4 or Letter pages with margins.", zh: "把 HEIC 照片按 A4 或 Letter 带边距放入页面。" },
    ],
    features: [
      { en: "Decodes HEIC/HEIF images to PNG in the browser and builds a PDF locally.", zh: "在浏览器内把 HEIC/HEIF 解码为 PNG 并在本地生成 PDF。" },
      { en: "A4, Letter, or original image size with orientation and margin controls.", zh: "支持 A4、Letter 或原图尺寸，并可选方向和边距。" },
      { en: "Accepts multiple files with remove controls and no upload.", zh: "支持多文件与移除操作，不上传文件。" },
    ],
    faq: [
      { q: { en: "Why might a HEIC file fail to convert?", zh: "为什么某些 HEIC 文件转换失败？" }, a: { en: "Decoding relies on the browser's HEIC support. If the browser cannot decode the file, export it as JPG from the device first, then use JPG to PDF.", zh: "解码依赖浏览器的 HEIC 支持；若无法读取，请先在设备上导出为 JPG，再用 JPG 转 PDF。" } },
      { q: { en: "Can I reorder photos before making the PDF?", zh: "生成 PDF 前可以调整照片顺序吗？" }, a: { en: "No. Files stay in the order selected; remove and re-add files if you need a different order.", zh: "不可以。文件按选择顺序排列；如需调整请移除后重新选择。" } },
      { q: { en: "Does it split multi-image HEIF files into separate pages?", zh: "会把多图 HEIF 文件拆成多页吗？" }, a: { en: "No. Each selected file is decoded as one image and becomes one page.", zh: "不会。每个所选文件解码为一张图片并生成一页。" } },
    ],
  },

  "json-to-csv": {
    privacyMode: "local",
    inputFormats: ["json"],
    outputFormats: ["csv"],
    relatedSlugs: ["csv-to-json", "json-to-xml", "json-to-yaml", "json-to-excel", "json-formatter-validator"],
    intro: {
      en: "JSON to CSV converts a root-level JSON array of objects into a flat CSV table in your browser. Paste the array into the Input box, choose the delimiter (comma, semicolon, or tab), and select Convert to CSV. The converter collects the union of keys across all records, so records with missing fields still align under the right columns instead of shifting sideways.\n\nNested objects are flattened using dot-notation path names such as address.city, and null values become empty cells. Arrays are always written as a JSON string inside a single cell; when the output contains such JSON strings, a warning reminds you that arrays and nested objects are stored as text. The first row is always a header row (there is no option to omit it), and cells containing the delimiter, quotes, or line breaks are quoted with doubled inner quotes. The result is shown as converted.csv with copy and download buttons. There is no UTF-8 BOM option, no array-expansion mode, no object-property picker, no file upload, and no pipe delimiter. Everything runs locally in your browser.",
      zh: "JSON 转 CSV 会在浏览器内把根级 JSON 对象数组转换为扁平 CSV 表格。把数组粘贴到输入框，选择分隔符（逗号、分号或 Tab），点击「转换为 CSV」。转换器会合并所有记录的键作为列集合，缺失字段的记录仍会对齐到正确列，不会错位。\n\n嵌套对象用点号路径展开（如 address.city），null 值写入空单元格。数组始终以 JSON 字符串写入单个单元格；输出包含这类 JSON 字符串时会提示数组与嵌套对象以文本形式存储。首行固定为表头（没有省略表头的选项）；单元格包含分隔符、引号或换行时会加引号并把内部引号双写。结果以 converted.csv 显示，带复制与下载按钮。工具不提供 UTF-8 BOM 选项、数组展开模式、对象属性选择器、文件上传或竖线分隔符。全部在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Paste a JSON array of objects into Input, or select Load sample to use an example with a nested object and an array.", zh: "把 JSON 对象数组粘贴到输入框，或用「填入示例」试用含嵌套对象与数组的示例。" },
      { en: "Choose the delimiter in the side panel: comma, semicolon, or tab.", zh: "在侧栏选择分隔符：逗号、分号或 Tab。" },
      { en: "Select Convert to CSV. A root value that is not an array, or an array item that is not an object, shows an error.", zh: "点击「转换为 CSV」。根值不是数组或数组项不是对象时会显示错误。" },
      { en: "Review converted.csv, including any warning about arrays stored as JSON strings, then copy or download it.", zh: "查看 converted.csv（留意数组以 JSON 字符串存储的提示），然后复制或下载。" },
    ],
    useCases: [
      { en: "Turning an API's JSON array response into a CSV table for a spreadsheet.", zh: "把 API 返回的 JSON 数组转为可导入表格的 CSV。" },
      { en: "Flattening records with nested address objects into columns like address.city.", zh: "把含嵌套 address 对象的记录展平为 address.city 这类列。" },
      { en: "Preparing a JSON customer export for a tool that accepts CSV input.", zh: "为只接受 CSV 输入的工具准备 JSON 客户导出数据。" },
      { en: "Checking which columns are produced across records with different keys.", zh: "确认键不同的记录合并后会生成哪些列。" },
    ],
    features: [
      { en: "Accepts a root-level JSON array of objects and builds the column set from the union of keys across records.", zh: "接受根级 JSON 对象数组，并按所有记录的键并集生成列集合。" },
      { en: "Flattens nested objects with dot paths (address.city) and writes null values as empty cells.", zh: "用点号路径（address.city）展平嵌套对象，null 值写为空单元格。" },
      { en: "Writes arrays as JSON strings in one cell and warns when the output contains such values.", zh: "数组以 JSON 字符串写入单个单元格，输出含此类值时给出提示。" },
      { en: "Always includes a header row and quotes cells containing the delimiter, quotes, or line breaks with doubled quotes.", zh: "始终输出表头行；含分隔符、引号或换行的单元格会加引号并双写内部引号。" },
      { en: "Delimiter choices comma, semicolon, or tab; outputs converted.csv with copy and download; runs locally.", zh: "分隔符可选逗号、分号或 Tab；输出 converted.csv，带复制与下载；在本地运行。" },
    ],
    faq: [
      { q: { en: "What kind of JSON input does it accept?", zh: "接受什么样的 JSON 输入？" }, a: { en: "A root-level array of objects, for example [{...},{...}]. If the root value is not an array, or any item is not an object (such as a scalar or nested array), the tool shows an error instead of converting. A single object is not wrapped automatically; wrap it in square brackets yourself.", zh: "根级对象数组，例如 [{...},{...}]。若根值不是数组，或任意数组项不是对象（如标量或嵌套数组），工具会报错而不转换。单个对象不会被自动包进数组，请自行用方括号包裹。" } },
      { q: { en: "How are nested objects and arrays handled?", zh: "嵌套对象与数组如何处理？" }, a: { en: "Nested objects are flattened with dot-notation keys, so address.city becomes its own column. Arrays — and any value left as an object-like JSON string — are always written as JSON strings inside one cell, and the result shows a warning when such values appear. Arrays are not expanded into multiple rows or indexed columns.", zh: "嵌套对象用点号键名展平，address.city 会成为独立列。数组（以及以 JSON 字符串形式保留的值）始终写入单个单元格，出现这类值时会给出提示。数组不会展开为多行或带下标的列。" } },
      { q: { en: "Can I choose whether to include a header row or add a UTF-8 BOM?", zh: "能选择是否包含表头或添加 UTF-8 BOM 吗？" }, a: { en: "No. The first row is always the header row built from the column names, and there is no UTF-8 BOM option. If your spreadsheet misreads UTF-8, import the file with an explicit UTF-8 encoding.", zh: "不能。首行固定为由列名组成的表头，且没有 UTF-8 BOM 选项。若表格软件误判 UTF-8，可在导入时显式选择 UTF-8 编码。" } },
      { q: { en: "Which delimiters are available?", zh: "可以选择哪些分隔符？" }, a: { en: "Comma (default), semicolon, or tab. A pipe delimiter is not offered. The same delimiter is used to quote values that contain it.", zh: "逗号（默认）、分号或 Tab，不提供竖线分隔符。包含所选分隔符的值会被正确加引号。" } },
      { q: { en: "How are commas, quotes, and line breaks in values handled?", zh: "值中的逗号、引号与换行如何处理？" }, a: { en: "A cell containing the delimiter, a double quote, or a line break is wrapped in double quotes, and embedded quotes are doubled. This keeps values intact in Excel and other CSV readers.", zh: "包含分隔符、双引号或换行的单元格会被双引号包裹，内部双引号会双写，从而保证值在 Excel 等 CSV 读取器中保持完整。" } },
      { q: { en: "Is my JSON uploaded or size-limited by a file cap?", zh: "我的 JSON 会上传吗？有文件大小限制吗？" }, a: { en: "No upload and no file input: conversion runs on the text in your browser only. Because data is pasted into a text box rather than read from a file, there is no configured file-size limit; very large inputs are limited only by available browser memory.", zh: "不会上传，也没有文件输入：转换只针对浏览器内的文本。由于数据通过文本框粘贴而非读取文件，工具没有配置文件大小上限；超大输入仅受浏览器可用内存限制。" } },
    ],
  },

  "csv-to-json": {
    privacyMode: "local",
    inputFormats: ["CSV"],
    outputFormats: ["JSON"],
    relatedSlugs: ["json-to-csv", "csv-viewer", "json-formatter-validator", "csv-to-excel"],
    description: { en: "Paste delimited rows and export a JSON array. Set the separator, choose whether the first row is a header, and control type inference.", zh: "粘贴分隔文本并导出 JSON 数组。可设置分隔符、选择首行是否为表头，以及是否推断数据类型。" },
    intro: {
      en: "Each data row becomes one object. With First row is header enabled, the first row supplies the field names. Otherwise, the tool assigns names such as column_1 and column_2. Use distinct headers so two columns do not share the same key.",
      zh: "每条数据行会转成一个对象。启用「首行为表头」后，第一行提供字段名。关闭后，工具会使用 column_1、column_2 等名称。请使用不同的表头名称，以免两列共用同一键名。",
    },
    howToSteps: [
      { en: "Paste the CSV text into Input. Choose comma, semicolon, or Tab to match how the file was exported.", zh: "把 CSV 文本粘贴到输入框，按原导出文件选择逗号、分号或 Tab 分隔。" },
      { en: "Set First row is header. Enable Infer numbers and booleans only if fields such as quantities and true or false flags should become JSON values of those types.", zh: "设置「首行为表头」。如果数量和 true、false 等标记应当转成对应的 JSON 类型，再勾选「推断数字/布尔类型」。" },
      { en: "Select Convert to JSON, check the object count and field names, then copy or download the .json file.", zh: "点击「转换为 JSON」，核对对象数量和字段名，再复制结果或下载 .json 文件。" },
    ],
    useCases: [
      { en: "Try the headers id,qty and the row 007,10. With type inference enabled, the id is the string \"007\" and the qty is the number 10. With inference off, both values are strings.", zh: "试用表头 id,qty 和数据行 007,10。启用类型推断后，id 是字符串 \"007\"，qty 是数字 10。关闭推断后，两项均为字符串。" },
    ],
    faq: [
      { q: { en: "Why did several columns become one field?", zh: "为什么几列合成了一个字段？" }, a: { en: "Check the delimiter. A spreadsheet export that uses semicolons needs the Semicolon option. Quote a cell that contains the chosen delimiter, for example \"Smith, Jane\" in comma-separated input.", zh: "检查分隔符。以分号导出的表格应选择「分号」。如果单元格本身包含当前分隔符，请用双引号包住它，例如逗号分隔文本中的 \"Smith, Jane\"。" } },
      { q: { en: "How do I keep an identifier column consistently as text?", zh: "如何让整列编号都保持文本类型？" }, a: { en: "Leave type inference off. Even without a leading zero, an ID like 123 stays the string \"123\" in the output.", zh: "保持类型推断关闭。即使 123 这样的编号没有前导零，输出仍会保留为字符串 \"123\"。" } },
    ],
  },

  "json-to-xml": {
    privacyMode: "local",
    inputFormats: ["json"],
    outputFormats: ["xml"],
    relatedSlugs: ["xml-to-json", "json-to-yaml", "json-formatter-validator", "xml-formatter", "csv-to-json"],
    intro: {
      en: "JSON to XML converts a pasted JSON document into an indented XML tree in your browser. Object properties become child elements, nested objects become nested elements, and arrays become repeated elements with the same tag name. The root element is fixed as root, and the Indent select sets 2 or 4 spaces per nesting level.\n\nKeys are sanitized into usable XML names: characters outside letters, digits, underscore, dot, colon, and hyphen are replaced with hyphens, and a name that does not start with a letter or underscore is prefixed with item-. Values are XML-escaped (&, <, >, quotes), null becomes an empty element, and arrays are emitted as repeated elements — a warning notes this because repeated tags cannot always reproduce a strict schema. The output is converted.xml with copy and download buttons. There is no custom root name, compact output, array wrapper, attribute mapping, CDATA handling, or file upload. Everything runs locally.",
      zh: "JSON 转 XML 会在浏览器内把粘贴的 JSON 文档转换为带缩进的 XML 树。对象属性成为子元素，嵌套对象成为嵌套元素，数组成为同名重复元素。根元素固定为 root，侧栏「缩进」可设置每层 2 或 4 个空格。\n\n键名会被净化为可用的 XML 名称：字母、数字、下划线、点、冒号与连字符之外的字符替换为连字符，首字符不是字母或下划线的名称加上 item- 前缀。值会做 XML 转义（&、<、>、引号），null 输出为空元素，数组输出为重复元素——由于重复标签未必符合严格 schema，结果中会给出提示。输出为 converted.xml，带复制与下载按钮。工具不提供自定义根元素名、紧凑输出、数组容器包裹、属性映射、CDATA 处理或文件上传。全部在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Paste JSON into Input, or select Load sample for a nested example.", zh: "把 JSON 粘贴到输入框，或点击「填入示例」试用嵌套示例。" },
      { en: "Choose two or four spaces in the Indent select.", zh: "在「缩进」下拉框选择 2 个或 4 个空格。" },
      { en: "Select Convert to XML. The output uses root as the root element and converts arrays to repeated elements.", zh: "点击「转换为 XML」。输出以 root 为根元素，并把数组转为重复元素。" },
      { en: "Review the warning about repeated elements, then copy the XML or download converted.xml.", zh: "查看重复元素提示，然后复制 XML 或下载 converted.xml。" },
    ],
    useCases: [
      { en: "Turning a JSON object into an XML snippet for a legacy endpoint.", zh: "把 JSON 对象转为供遗留接口使用的 XML 片段。" },
      { en: "Generating an indented XML representation of JSON config for review.", zh: "为审阅生成 JSON 配置的带缩进 XML 表示。" },
      { en: "Converting a list of records into repeated XML elements.", zh: "把记录列表转换为同名重复 XML 元素。" },
      { en: "Producing XML from JSON locally without sending payloads to a server.", zh: "在本地把 JSON 转为 XML，不向服务器发送载荷。" },
    ],
    features: [
      { en: "Maps object properties to child elements, nested objects to nested elements, and arrays to repeated elements with the same tag.", zh: "对象属性映射为子元素，嵌套对象映射为嵌套元素，数组映射为同名重复元素。" },
      { en: "Uses a fixed root element named root and 2- or 4-space indentation from the Indent select.", zh: "根元素固定为 root，缩进由侧栏在 2 或 4 个空格间选择。" },
      { en: "Sanitizes keys into XML-safe names (invalid characters become hyphens; invalid first characters get an item- prefix) and escapes values.", zh: "把键名净化为 XML 安全名称（非法字符替换为连字符，非法首字符加 item- 前缀），并对值做转义。" },
      { en: "Warns that arrays are emitted as repeated XML elements; outputs converted.xml with copy and download.", zh: "提示数组以重复元素输出；输出 converted.xml 并支持复制与下载。" },
      { en: "No custom root, compact mode, array wrapper, attributes, or CDATA; runs locally in your browser.", zh: "不提供自定义根、紧凑模式、数组包裹、属性或 CDATA；在浏览器本地运行。" },
    ],
    faq: [
      { q: { en: "How are JSON arrays converted to XML?", zh: "JSON 数组如何转为 XML？" }, a: { en: "Each item in an array becomes a repeated element using the array's property name as the tag, and the result shows a warning that arrays are emitted as repeated XML elements. There is no option to wrap repeated items in a container element.", zh: "数组每项都会成为以该数组属性名为标签的重复元素，结果会提示数组以重复元素输出。工具没有把重复项包进容器元素的选项。" } },
      { q: { en: "What happens to keys that are not valid XML names?", zh: "非法 XML 名称的键会怎样？" }, a: { en: "Characters outside letters, digits, underscore, dot, colon, and hyphen are replaced with hyphens, and names that do not start with a letter or underscore get an item- prefix. For example a key with a space becomes hyphenated, and 123 becomes item-123.", zh: "字母、数字、下划线、点、冒号与连字符之外的字符会替换为连字符；首字符不是字母或下划线的名称会加上 item- 前缀。例如含空格的键会变成连字符连接，123 会变成 item-123。" } },
      { q: { en: "Can I choose the root element name or compact output?", zh: "能选择根元素名或紧凑输出吗？" }, a: { en: "No. The root element is always root, and the output is always indented with the selected 2 or 4 spaces. There is no compact mode or custom root option.", zh: "不能。根元素固定为 root，输出始终按所选 2 或 4 个空格缩进。没有紧凑模式或自定义根选项。" } },
      { q: { en: "Are attributes or CDATA used?", zh: "会使用属性或 CDATA 吗？" }, a: { en: "No. JSON properties always become elements; there is no @attr attribute mapping. Values containing special characters are XML-escaped (&, <, >, quotes) rather than wrapped in CDATA.", zh: "不会。JSON 属性一律成为元素，没有 @attr 属性映射。含特殊字符的值会做 XML 转义（&、<、>、引号），不会用 CDATA 包裹。" } },
      { q: { en: "What happens if the top-level JSON value is an array?", zh: "顶层 JSON 值是数组会怎样？" }, a: { en: "Each array item is emitted as a repeated root element instead of a single root. Wrap the array in an object property if you need a single root element.", zh: "数组每项会输出为重复的 root 元素，而不是单一根元素。若需要单一根元素，请把数组放进某个对象属性中。" } },
      { q: { en: "Is my JSON uploaded?", zh: "我的 JSON 会上传吗？" }, a: { en: "No. Conversion runs entirely in your browser using pasted text; there is no file upload and no payload leaves your device.", zh: "不会。转换完全在浏览器内基于粘贴文本完成；没有文件上传，载荷不会离开你的设备。" } },
    ],
  },
  "xml-to-json": {
    privacyMode: "local",
    inputFormats: ["xml"],
    outputFormats: ["json"],
    relatedSlugs: ["json-to-xml", "json-formatter-validator", "yaml-validator", "xml-formatter", "json-to-yaml"],
    intro: {
      en: "XML to JSON parses pasted XML with a lightweight parser and writes a JSON object keyed by the root element name. XML declarations and comments are removed, a single root element is required, and closing tags must match their opening tags. Child elements become properties; repeated child names become arrays; attributes are stored under an @attributes object and text content under #text when the element also has attributes or children. Leaf elements with only text become plain strings.\n\nThe JSON is formatted with the selected 2- or 4-space indent and saved as converted.json with copy and download buttons. It is a subset parser: DTDs, namespace semantics, and CDATA sections are not interpreted, comments are dropped, all values stay strings (no number or boolean coercion), and the @attributes and #text keys are not configurable. Errors are reported for empty XML, mismatched or unclosed tags, or multiple root elements. Everything runs locally.",
      zh: "XML 转 JSON 使用轻量解析器解析粘贴的 XML，并输出以根元素名为键的 JSON 对象。XML 声明与注释会被移除，文档必须有单一根元素，闭合标签必须与开始标签匹配。子元素成为属性；同名子元素重复出现时成为数组；属性存入 @attributes 对象，当元素同时含属性或子元素时，文本内容存入 #text。仅含文本的叶子元素直接成为字符串。\n\nJSON 按侧栏所选的 2 或 4 个空格缩进，保存为 converted.json，带复制与下载按钮。它是子集解析器：不解释 DTD、命名空间语义与 CDATA 段，注释会被丢弃，所有值保持字符串（不做数字或布尔转换），@attributes 与 #text 键名不可配置。空 XML、标签不匹配或未闭合、多个根元素会报错。全部在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Paste XML into Input, or select Load sample for an example with attributes and repeated elements.", zh: "把 XML 粘贴到输入框，或点击「填入示例」试用含属性与重复元素的示例。" },
      { en: "Choose two or four spaces in the Indent select for the JSON output.", zh: "在「缩进」下拉框选择 JSON 输出的 2 或 4 个空格。" },
      { en: "Select Convert to JSON. Mismatched or unclosed tags and multiple roots show an error.", zh: "点击「转换为 JSON」。标签不匹配、未闭合或多个根元素时会报错。" },
      { en: "Review converted.json, including the note about @attributes/#text, then copy or download it.", zh: "查看 converted.json（留意 @attributes/#text 提示），然后复制或下载。" },
    ],
    useCases: [
      { en: "Inspecting a small XML config or payload as JSON structure.", zh: "以 JSON 结构查看小型 XML 配置或载荷。" },
      { en: "Converting an RSS-style snippet with repeated items into arrays.", zh: "把含重复条目的 RSS 风格片段转为数组。" },
      { en: "Reading attributes and text content of an element without a full XML library.", zh: "无需完整 XML 库即可查看元素的属性与文本内容。" },
      { en: "Producing a JSON copy of pasted XML locally.", zh: "在本地把粘贴的 XML 转为 JSON 副本。" },
    ],
    features: [
      { en: "Converts child elements to object properties and repeated child names to arrays.", zh: "将子元素转为对象属性，同名重复子元素转为数组。" },
      { en: "Stores attributes under @attributes and mixed/co-located text under #text; leaf elements with only text become strings.", zh: "属性存入 @attributes，含属性或子元素时的文本存入 #text；仅含文本的叶子元素成为字符串。" },
      { en: "Removes XML declarations and comments, requires a single root, and validates matched opening/closing tags.", zh: "移除 XML 声明与注释，要求单一根元素，并校验开始/闭合标签匹配。" },
      { en: "Outputs converted.json with 2- or 4-space indentation, copy, and download; all values remain strings.", zh: "输出 converted.json，支持 2 或 4 空格缩进、复制与下载；所有值保持字符串。" },
      { en: "Subset parser: no DTD, namespace semantics, CDATA, or configurable attribute/text keys; runs locally.", zh: "子集解析器：不处理 DTD、命名空间语义、CDATA，也不支持自定义属性/文本键；本地运行。" },
    ],
    faq: [
      { q: { en: "How are attributes and text content represented?", zh: "属性与文本内容如何表示？" }, a: { en: "Attributes are collected under @attributes. When an element has attributes or child elements, its trimmed text is stored under #text (joined with spaces if split across tokens); if it has no attributes or children, its text becomes a plain string value. The keys @attributes and #text are fixed.", zh: "属性收集在 @attributes 下。元素含属性或子元素时，其去首尾空白后的文本存入 #text（多段文本用空格连接）；若既无属性也无子元素，文本直接作为字符串值。@attributes 与 #text 键名固定。" } },
      { q: { en: "How are repeated elements handled?", zh: "重复元素如何处理？" }, a: { en: "When the same child tag appears more than once under a parent, the values are collected into a JSON array in document order. A single occurrence remains a single value rather than a one-element array.", zh: "同一父元素下同名子标签出现多次时，其值会按文档顺序收集为 JSON 数组；仅出现一次时仍为单值而非单元素数组。" } },
      { q: { en: "Does it coerce numbers and booleans or let me configure keys?", zh: "会转换数字与布尔类型或允许配置键名吗？" }, a: { en: "No. Every text value stays a string, and @attributes/#text are not configurable. There are also no whitespace-trimming or mixed-content ordering toggles.", zh: "不会。所有文本值保持字符串，@attributes/#text 不可配置；也没有空白裁剪或混合内容顺序开关。" } },
      { q: { en: "Does it support DTDs, namespaces, or CDATA?", zh: "支持 DTD、命名空间或 CDATA 吗？" }, a: { en: "Not as a full XML processor. DTD declarations are skipped, namespace prefixes stay part of the tag name text without URI resolution, and CDATA sections are not handled specially. Comments are removed. Use a full XML library when those constructs matter.", zh: "不支持完整处理。DTD 声明会被跳过，命名空间前缀作为标签名文本保留而不解析 URI，CDATA 段不做特殊处理，注释会被移除。需要这些构造时请使用完整 XML 库。" } },
      { q: { en: "Can I upload an XML file or choose a different attribute prefix?", zh: "可以上传 XML 文件或选择其它属性前缀吗？" }, a: { en: "No. Input is pasted text only (use Load sample to try an example); the attribute prefix @ and text key #text are fixed.", zh: "不能。输入仅支持粘贴文本（可用「填入示例」试用）；属性前缀 @ 与文本键 #text 固定不变。" } },
      { q: { en: "Is my XML uploaded?", zh: "我的 XML 会上传吗？" }, a: { en: "No. Parsing and JSON generation run entirely in your browser; the XML is not sent to a server.", zh: "不会。解析与 JSON 生成完全在浏览器内完成，XML 不会发送到服务器。" } },
    ],
  },
  "json-to-yaml": {
    privacyMode: "local",
    inputFormats: ["json"],
    outputFormats: ["yaml"],
    relatedSlugs: ["yaml-to-json", "json-formatter-validator", "json-to-xml", "yaml-validator", "csv-to-json"],
    intro: {
      en: "JSON to YAML reformats a pasted JSON document as indented YAML in your browser. Objects become mappings, arrays become dash-prefixed sequences, and nested objects inside arrays are placed on following lines. Strings are written plain unless they are empty, start with a YAML indicator character, end with whitespace, contain a colon followed by a space, or contain a newline — in those cases JSON-style double-quoted escaping is applied, so multi-line strings appear quoted with \\n rather than as block scalars.\n\nThe output uses the nesting indent chosen in the side panel — two or four spaces — preserves key order and is saved as converted.yaml with copy and download buttons. A warning notes that conversion cannot create YAML comments, anchors, or custom tags. There is no block-scalar toggle or file upload. Everything runs locally.",
      zh: "JSON 转 YAML 会在浏览器内把粘贴的 JSON 文档重排为带缩进的 YAML。对象成为映射，数组成为带短横线的序列，数组内的嵌套对象放在后续行中。字符串通常直接输出，但若为空、以 YAML 指示字符开头、以空白结尾、包含「冒号加空格」，或包含换行，则会采用 JSON 风格的双引号转义——因此多行字符串会以带 \\n 的引号形式出现，而非块标量。\n\n输出按侧栏「缩进」所选的每层 2 或 4 个空格缩进，保留键顺序，保存为 converted.yaml，带复制与下载按钮。结果会提示转换无法生成 YAML 注释、锚点或自定义标签。没有块标量开关或文件上传。全部在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Paste JSON into Input, or select Load sample for an example with nested objects and arrays.", zh: "把 JSON 粘贴到输入框，或点击「填入示例」试用含嵌套对象与数组的示例。" },
      { en: "Choose two or four spaces in the Indent select, then select Convert to YAML. The output keeps key order at the selected indent.", zh: "在「缩进」下拉框选择 2 或 4 个空格，然后点击「转换为 YAML」。输出会按所选缩进保留键顺序。" },
      { en: "Review converted.yaml, including any values quoted with \\n for line breaks and the warning about comments/anchors.", zh: "查看 converted.yaml，留意多行字符串的 \\n 引号写法与注释/锚点提示。" },
      { en: "Copy the YAML or download converted.yaml.", zh: "复制 YAML 或下载 converted.yaml。" },
    ],
    useCases: [
      { en: "Turning a JSON config snippet into indented YAML for a manifest.", zh: "把 JSON 配置片段转为带缩进的 YAML 清单。" },
      { en: "Reformatting JSON settings as YAML for easier manual editing.", zh: "把 JSON 设置重排为 YAML 便于手动编辑。" },
      { en: "Producing a YAML representation that preserves the original key order.", zh: "生成保留原始键顺序的 YAML 表示。" },
      { en: "Converting local JSON data without uploading it.", zh: "在本地转换 JSON 数据，不上传内容。" },
    ],
    features: [
      { en: "Converts objects to mappings and arrays to dash-prefixed sequences, nesting objects inside arrays on following lines.", zh: "对象转为映射，数组转为短横线序列，数组内对象嵌套在后续行。" },
      { en: "Writes strings plain unless they need double-quoted escaping (YAML indicator characters, edge whitespace, ': ', or newlines).", zh: "字符串默认直接输出，仅在需要时加双引号转义（YAML 指示字符、边缘空白、': ' 或换行）。" },
      { en: "Outputs converted.yaml with 2- or 4-space indentation from the side-panel Indent select, preserving key order, with copy and download buttons.", zh: "按侧栏「缩进」的 2 或 4 空格输出 converted.yaml，保留键顺序，带复制与下载按钮。" },
      { en: "Warns that comments, anchors, and custom tags are not created; no block scalars or file upload.", zh: "提示不会生成注释、锚点与自定义标签；不支持块标量或文件上传。" },
      { en: "Indentation follows the side-panel Indent select (2 or 4 spaces); runs locally in your browser.", zh: "缩进遵循侧栏「缩进」选项（2 或 4 个空格）；在浏览器本地运行。" },
    ],
    faq: [
      { q: { en: "Does it use YAML 1.2 features or block scalars?", zh: "会使用 YAML 1.2 特性或块标量吗？" }, a: { en: "No. It writes a simple indented mapping/sequence representation. Multi-line strings are emitted as double-quoted strings with escaped \\n, not as | or > block scalars, and no YAML comments, anchors, or custom tags are produced.", zh: "不会。它输出简单的缩进映射/序列表示。多行字符串以带转义 \\n 的双引号字符串输出，而不是 | 或 > 块标量，也不会生成 YAML 注释、锚点或自定义标签。" } },
      { q: { en: "Which strings are quoted?", zh: "哪些字符串会加引号？" }, a: { en: "Strings are double-quoted (JSON-style) when they are empty, start with a YAML indicator character, end with whitespace, contain a colon followed by a space, or contain a line break. Ordinary strings and number/boolean/null literals are written without quotes.", zh: "字符串为空、以 YAML 指示字符开头、以空白结尾、包含冒号加空格，或包含换行时，会用 JSON 风格双引号包裹。普通字符串与数字/布尔/null 字面量不带引号。" } },
      { q: { en: "Can I choose 4-space indentation?", zh: "能选择 4 空格缩进吗？" }, a: { en: "Yes. Choose 2 or 4 spaces in the side-panel Indent select; every nesting level in the converted.yaml output uses that indentation, and the stats line reports the chosen indent.", zh: "可以。在侧栏「缩进」选择 2 或 4 个空格，converted.yaml 的每一层嵌套都会使用该缩进，结果摘要也会显示所选缩进。" } },
      { q: { en: "Does it preserve key order?", zh: "会保留键顺序吗？" }, a: { en: "Yes. Properties are written in the same order as they appear in the parsed JSON object.", zh: "会。属性按解析后的 JSON 对象中的顺序输出。" } },
      { q: { en: "Does the output validate as YAML?", zh: "输出能通过 YAML 校验吗？" }, a: { en: "The output uses plain mappings, dash sequences, and quoted strings that the paired YAML Validator subset understands. If your data contains unusual keys or values, run it through YAML Validator before committing it to a config repository.", zh: "输出使用普通映射、短横线序列与引号字符串，可被配套的 YAML 验证器子集识别。若数据含特殊键或值，提交到配置仓库前请先用 YAML 验证器检查。" } },
      { q: { en: "Is my JSON uploaded?", zh: "我的 JSON 会上传吗？" }, a: { en: "No. Conversion runs entirely in your browser on pasted text; there is no file upload and nothing is sent to a server.", zh: "不会。转换完全在浏览器内基于粘贴文本完成；没有文件上传，也不会向服务器发送任何内容。" } },
    ],
  },
  "yaml-to-json": {
    privacyMode: "local",
    inputFormats: ["yaml","yml"],
    outputFormats: ["json"],
    relatedSlugs: ["json-to-yaml", "yaml-validator", "json-formatter-validator", "xml-to-json", "json-to-xml"],
    intro: {
      en: "YAML to JSON parses pasted YAML with a lightweight subset parser and outputs formatted JSON. It supports common documents: name: value mappings, nested blocks by indentation, dash-item lists, simple scalars (null, true/false, numbers, quoted strings), JSON-style flow arrays/objects, and # comments (which are dropped). A line outside this subset produces an Unsupported YAML line error.\n\nThe JSON uses the 2- or 4-space indent selected in the side panel and is saved as converted.json with copy and download buttons. Anchors and aliases, multi-document streams separated by ---, block scalars (| or >), and tags are not supported. Scalar conversion is always applied — null, true, false, and numeric literals become JSON types while everything else stays a string — with no coercion toggle. Everything runs locally in your browser.",
      zh: "YAML 转 JSON 使用轻量 YAML 子集解析器解析粘贴内容并输出格式化 JSON。支持常见文档：键: 值 映射、按缩进嵌套的块、短横线列表、简单标量（null、true/false、数字、带引号字符串）、JSON 风格流式数组/对象，以及 # 注释（会被丢弃）。遇到支持子集之外的写法会报 Unsupported YAML line 错误。\n\nJSON 使用侧栏所选的 2 或 4 空格缩进，保存为 converted.json，带复制与下载按钮。不支持锚点与别名、以 --- 分隔的多文档流、块标量（| 或 >）以及标签。标量转换始终生效——null、true、false 与数字字面量变为 JSON 类型，其余保持字符串——没有类型转换开关。全部在浏览器本地运行。",
    },
    howToSteps: [
      { en: "Paste YAML into Input, or select Load sample for an example with nested lists.", zh: "把 YAML 粘贴到输入框，或点击「填入示例」试用含嵌套列表的示例。" },
      { en: "Choose two or four spaces in the Indent select for the output JSON.", zh: "在「缩进」下拉框选择输出 JSON 的 2 或 4 个空格。" },
      { en: "Select Convert to JSON. If a line is outside the supported subset, an Unsupported YAML line error points to it.", zh: "点击「转换为 JSON」。若某行超出支持子集，会以 Unsupported YAML line 错误指出。" },
      { en: "Review converted.json, then copy it or download the file.", zh: "查看 converted.json，然后复制或下载文件。" },
    ],
    useCases: [
      { en: "Turning a simple YAML config snippet into JSON.", zh: "把简单 YAML 配置片段转为 JSON。" },
      { en: "Checking how nested YAML mappings and lists normalize into JSON.", zh: "查看嵌套 YAML 映射与列表归一化为 JSON 的结构。" },
      { en: "Converting a small YAML list into a JSON array for a script fixture.", zh: "把小型 YAML 列表转为 JSON 数组供脚本夹具使用。" },
      { en: "Inspecting YAML locally without sending it to a server.", zh: "在本地查看 YAML，不向服务器发送内容。" },
    ],
    features: [
      { en: "Parses common YAML mappings, dash lists, nested blocks, scalars, quoted strings, and JSON-style flow arrays/objects.", zh: "解析常见 YAML 映射、短横线列表、嵌套块、标量、带引号字符串与 JSON 风格流式数组/对象。" },
      { en: "Drops # comments and blank lines; reports Unsupported YAML line for syntax outside the subset.", zh: "忽略 # 注释与空行；超出子集的写法报 Unsupported YAML line。" },
      { en: "Always converts null, true/false, and numeric literals to JSON types; other values stay strings, with no coercion toggle.", zh: "始终将 null、true/false 与数字字面量转为 JSON 类型，其余保持字符串，没有类型转换开关。" },
      { en: "Outputs converted.json with 2- or 4-space indentation, copy, and download.", zh: "输出 converted.json，支持 2 或 4 空格缩进、复制与下载。" },
      { en: "No anchors/aliases, multi-document streams, block scalars, or file upload; runs locally.", zh: "不支持锚点/别名、多文档流、块标量或文件上传；本地运行。" },
    ],
    faq: [
      { q: { en: "Does it support anchors, aliases, or multi-document YAML?", zh: "支持锚点、别名或多文档 YAML 吗？" }, a: { en: "No. Anchors (&), aliases (*), multi-document separators (---), block scalars (| or >), and tags are outside the supported subset and typically produce an Unsupported YAML line error.", zh: "不支持。锚点（&）、别名（*）、多文档分隔符（---）、块标量（| 或 >）与标签都超出支持子集，通常会报 Unsupported YAML line 错误。" } },
      { q: { en: "Are numbers and booleans converted automatically, and is there a toggle?", zh: "数字和布尔会自动转换吗？有开关吗？" }, a: { en: "Conversion is always on: null, true, false, and numeric literals become JSON null, booleans, or numbers. Words such as yes, no, on, and off stay strings, and there is no type-coercion toggle.", zh: "转换始终生效：null、true、false 与数字字面量会变为 JSON 的 null、布尔或数字；yes、no、on、off 等词保持字符串，且没有类型转换开关。" } },
      { q: { en: "How are comments and blank lines handled?", zh: "注释与空行如何处理？" }, a: { en: "Blank lines and # comments (whole-line or trailing) are skipped and are not preserved in the JSON output.", zh: "空行以及整行或行尾的 # 注释会被跳过，不会保留在 JSON 输出中。" } },
      { q: { en: "What output format does it produce?", zh: "输出格式是什么？" }, a: { en: "A JSON document with the value parsed from your YAML, indented with the selected 2 or 4 spaces and saved as converted.json for copy or download. It does not minify or validate against the full YAML 1.2 specification.", zh: "根据解析结果生成的 JSON 文档，按所选 2 或 4 个空格缩进，保存为 converted.json 供复制或下载。它不压缩输出，也不按完整 YAML 1.2 规范校验。" } },
      { q: { en: "Why do I get an Unsupported YAML line error?", zh: "为什么会报 Unsupported YAML line 错误？" }, a: { en: "The line uses syntax outside the lightweight parser's subset — for example an anchor, a document separator, or a line that is neither key: value nor a dash item. Simplify the construct or use a full YAML parser.", zh: "该行使用了轻量解析器支持子集之外的写法——例如锚点、文档分隔符，或既不是 键: 值 也不是短横线项的行。请简化该构造或改用完整 YAML 解析器。" } },
      { q: { en: "Is my YAML uploaded?", zh: "我的 YAML 会上传吗？" }, a: { en: "No. Parsing and JSON generation run entirely in your browser on pasted text; nothing is sent to a server.", zh: "不会。解析与 JSON 生成完全在浏览器内基于粘贴文本完成，不会向服务器发送任何内容。" } },
    ],
  },
  "excel-to-csv": {
    privacyMode: "local",
    inputFormats: ["xlsx"],
    outputFormats: ["csv"],
    relatedSlugs: ["csv-to-excel", "excel-to-json", "excel-to-pdf", "csv-to-json", "csv-merge"],
    intro: {
      en: "The Excel to CSV converter reads an .xlsx file in the browser and converts the first worksheet into a comma-separated CSV. It reads stored cell values (including shared strings, inline strings, booleans, and cached formula results) and quotes fields containing commas, quotes, or line breaks.\n\nOnly the first worksheet is converted. There is no sheet picker, multi-sheet ZIP export, .xls support, delimiter choice, UTF-8 BOM option, or date-format conversion; numeric date serials are exported as stored numbers. The download is named converted.csv.",
      zh: "Excel 转 CSV 在浏览器内读取 .xlsx 文件，把第一张工作表转换为逗号分隔 CSV。工具读取已存储的单元格值（包括共享字符串、内联字符串、布尔值和缓存的公式结果），并对含逗号、引号或换行的字段加引号。\n\n工具只转换第一张工作表，没有工作表选择器、多表 ZIP 导出、.xls 支持、分隔符选择、UTF-8 BOM 开关或日期格式转换；日期序列号会按存储数字导出。下载文件名为 converted.csv。",
    },
    howToSteps: [
      { en: "Choose one .xlsx file.", zh: "选择一个 .xlsx 文件。" },
      { en: "Select Convert to read the first worksheet and build the CSV locally.", zh: "点击「转换」，在本地读取第一张工作表并生成 CSV。" },
      { en: "Review the preview and stats, then select Download result for converted.csv.", zh: "查看预览和统计，再点击「下载结果」获取 converted.csv。" },
    ],
    useCases: [
      { en: "Exporting the first sheet of an .xlsx list into a CSV for import.", zh: "把 .xlsx 列表的第一张表导出为 CSV 以便导入。" },
      { en: "Turning a single-sheet spreadsheet export into comma-separated text.", zh: "把单表表格导出转为逗号分隔文本。" },
      { en: "Getting the stored values from an .xlsx sheet without uploading it.", zh: "无需上传即可获取 .xlsx 工作表中的已存值。" },
    ],
    features: [
      { en: "Converts the first worksheet of an .xlsx file using a comma delimiter.", zh: "使用逗号分隔符转换 .xlsx 文件的第一张工作表。" },
      { en: "Quotes CSV fields that contain commas, quotes, or line breaks.", zh: "对含逗号、引号或换行的 CSV 字段加引号。" },
      { en: "Runs entirely in the browser and reports data rows and column count.", zh: "全程在浏览器本地运行，并显示数据行数与列数。" },
    ],
    faq: [
      { q: { en: "Does it support .xls files?", zh: "支持 .xls 文件吗？" }, a: { en: "No. Only .xlsx files are accepted.", zh: "不支持，只能选择 .xlsx 文件。" } },
      { q: { en: "Are all worksheets converted?", zh: "会转换所有工作表吗？" }, a: { en: "No. Only the first worksheet is read; there is no multi-sheet or ZIP option.", zh: "不会。工具只读取第一张工作表，没有多表或 ZIP 选项。" } },
      { q: { en: "How are dates and formulas handled?", zh: "日期和公式如何处理？" }, a: { en: "Formulas are not recalculated: the tool exports the value stored in the cell. Dates stored as Excel serial numbers remain numeric text rather than being reformatted.", zh: "公式不会重算，工具导出单元格中存储的值；以 Excel 序列号存储的日期仍保持数字形式，不会重新格式化。" } },
    ],
  },

  "csv-to-excel": {
    privacyMode: "local",
    inputFormats: ["csv"],
    outputFormats: ["xlsx"],
    relatedSlugs: ["excel-to-csv", "excel-to-json", "csv-to-json", "excel-to-pdf", "csv-viewer"],
    intro: {
      en: "The CSV to Excel converter takes CSV text pasted into the input box and builds a single-sheet .xlsx file locally. It parses comma-separated fields with quoted-value and line-break handling, skips rows that are entirely empty, and writes the result to Sheet1.\n\nThere is no file upload, delimiter selector or auto-detection, multi-CSV import, header styling, column-width calculation, or date recognition. Cells whose text is a plain integer or decimal are written as numeric cells; everything else is written as text. The download is converted.xlsx.",
      zh: "CSV 转 Excel 接收粘贴在输入框中的 CSV 文本，在本地生成单表 .xlsx 文件。工具按逗号解析字段，支持引号字段与换行，跳过整行为空的行，并写入 Sheet1。\n\n工具没有文件上传、分隔符选择或自动检测、多 CSV 导入、表头样式、列宽计算或日期识别。文本为普通整数或小数的单元格写成数值单元格，其余写成文本。下载文件为 converted.xlsx。",
    },
    howToSteps: [
      { en: "Paste comma-separated text into the Input box.", zh: "在「输入」框中粘贴逗号分隔文本。" },
      { en: "Select Convert to build a one-sheet .xlsx locally.", zh: "点击「转换」，在本地生成单表 .xlsx。" },
      { en: "Check the preview and download converted.xlsx.", zh: "检查预览并下载 converted.xlsx。" },
    ],
    useCases: [
      { en: "Turning a pasted CSV export into an .xlsx file for a colleague.", zh: "把粘贴的 CSV 导出转为 .xlsx 供同事使用。" },
      { en: "Preparing a simple single-sheet workbook from comma-separated rows.", zh: "从逗号分隔行生成简单单表工作簿。" },
      { en: "Converting a small CSV snippet without uploading a file.", zh: "无需上传文件即可转换小型 CSV 片段。" },
    ],
    features: [
      { en: "Parses comma-separated text with quoted fields and CRLF/LF line endings.", zh: "解析带引号字段和 CRLF/LF 换行的逗号分隔文本。" },
      { en: "Writes a single Sheet1 .xlsx with numeric-looking cells stored as numbers.", zh: "生成单表 Sheet1 .xlsx，普通数字单元格存为数值。" },
      { en: "Skips blank rows and reports data-row and column counts.", zh: "跳过空白行，并报告数据行数与列数。" },
    ],
    faq: [
      { q: { en: "Does it accept TSV or detect other delimiters?", zh: "支持 TSV 或自动识别其他分隔符吗？" }, a: { en: "No. The parser uses a comma delimiter only; tabs are not treated as separators.", zh: "不支持。解析器只使用逗号分隔符，制表符不会被当作分隔符。" } },
      { q: { en: "Are dates converted to Excel dates?", zh: "日期会转为 Excel 日期吗？" }, a: { en: "No. Only simple integer or decimal strings become numeric cells; dates remain text.", zh: "不会。只有简单整数或小数字符串会成为数值单元格，日期保持文本。" } },
      { q: { en: "Can I import several CSV files into separate sheets?", zh: "可以导入多个 CSV 到不同工作表吗？" }, a: { en: "No. Each run creates one sheet named Sheet1 from the pasted text.", zh: "不能。每次转换只根据粘贴文本生成一个名为 Sheet1 的工作表。" } },
    ],
  },

  "excel-to-json": {
    privacyMode: "local",
    inputFormats: ["xlsx"],
    outputFormats: ["json"],
    relatedSlugs: ["json-to-excel", "excel-to-csv", "csv-to-json", "excel-to-pdf", "json-formatter-validator"],
    intro: {
      en: "The Excel to JSON converter reads the first worksheet of an .xlsx file and emits a JSON array of objects. The first non-empty row supplies the keys; if a header cell is blank, the key falls back to column_1, column_2, and so on, and every record value is exported as a string.\n\nThe download is converted.json with two-space indentation. There is no worksheet picker, output-shape selector, null/omit option for empty cells, date-to-ISO conversion, or .xls support.",
      zh: "Excel 转 JSON 读取 .xlsx 文件的第一张工作表，并输出 JSON 对象数组。第一个非空行作为键；表头单元格为空时使用 column_1、column_2 等占位名，所有记录值都以字符串导出。\n\n下载文件为两空格缩进的 converted.json。工具没有工作表选择器、输出形态选择、空单元格 null/省略选项、日期转 ISO 功能，也不支持 .xls。",
    },
    howToSteps: [
      { en: "Choose one .xlsx file.", zh: "选择一个 .xlsx 文件。" },
      { en: "Select Convert to build objects from the first worksheet's header row.", zh: "点击「转换」，按第一张工作表的表头行生成对象。" },
      { en: "Check the preview and download converted.json.", zh: "检查预览并下载 converted.json。" },
    ],
    useCases: [
      { en: "Generating a JSON array from a clean single-sheet .xlsx table.", zh: "从规整的单表 .xlsx 生成 JSON 数组。" },
      { en: "Turning an exported list into JSON without uploading the workbook.", zh: "不上传工作簿即可把导出的列表转为 JSON。" },
      { en: "Checking headers and row counts before a JSON import.", zh: "在 JSON 导入前核对表头与行数。" },
    ],
    features: [
      { en: "Maps first-row headers to object keys and exports a JSON array.", zh: "用首行表头作为对象键并导出 JSON 数组。" },
      { en: "Falls back to column_N keys for blank header cells.", zh: "空表头使用 column_N 占位键。" },
      { en: "Reports object and field counts with an in-browser preview.", zh: "显示对象数与字段数，并提供本地预览。" },
    ],
    faq: [
      { q: { en: "Can I choose between objects, grouped objects, or arrays?", zh: "可以选择对象、分组对象或数组形态吗？" }, a: { en: "No. The output is always an array of objects built from the first row's headers.", zh: "不能。输出始终是按首行表头生成的对象数组。" } },
      { q: { en: "How are empty cells and dates exported?", zh: "空单元格和日期怎样导出？" }, a: { en: "Empty cells become empty strings, and dates stored as serial numbers remain their stored numeric strings. There is no null or ISO-date option.", zh: "空单元格导出为空字符串；以序列号存储的日期保持数字字符串，没有 null 或 ISO 日期选项。" } },
      { q: { en: "Does it convert multiple sheets or .xls files?", zh: "支持多工作表或 .xls 吗？" }, a: { en: "No. Only the first worksheet of an .xlsx file is read.", zh: "不支持，工具只读取 .xlsx 文件的第一张工作表。" } },
    ],
  },

  "json-to-excel": {
    privacyMode: "local",
    inputFormats: ["json"],
    outputFormats: ["xlsx"],
    relatedSlugs: ["excel-to-json", "excel-to-csv", "json-to-csv", "csv-to-excel", "json-formatter-validator"],
    intro: {
      en: "The JSON to Excel converter turns pasted JSON into a single-sheet .xlsx file. The input must be an array of objects: nested objects are flattened with dot-notation keys, arrays are stored as JSON strings in one cell, and the header row is the union of all keys across records.\n\nThere are no array-handling modes, styling, typed-boolean options, multiple sheets, or file upload. Values that look like a simple integer or decimal are written as numeric cells; other values, including booleans, are stored as text. The download is converted.xlsx.",
      zh: "JSON 转 Excel 把粘贴的 JSON 转为单表 .xlsx 文件。输入必须是对象数组：嵌套对象按点号键名展平，数组作为 JSON 字符串写入单个单元格，表头行取所有记录键的并集。\n\n工具没有数组处理模式、样式、布尔类型选项、多工作表或文件上传。看起来是普通整数或小数的值会写成数值单元格，其他值（包括布尔值）存为文本。下载文件为 converted.xlsx。",
    },
    howToSteps: [
      { en: "Paste a JSON array of objects into the Input box.", zh: "在「输入」框中粘贴 JSON 对象数组。" },
      { en: "Select Convert to flatten keys and build the workbook.", zh: "点击「转换」，展平键名并生成工作簿。" },
      { en: "Review the preview and download converted.xlsx.", zh: "查看预览并下载 converted.xlsx。" },
    ],
    useCases: [
      { en: "Turning an API response array into a quick spreadsheet.", zh: "把 API 响应数组快速转为表格。" },
      { en: "Exporting a JSON list of records with nested fields to columns.", zh: "把含嵌套字段的 JSON 记录导出为多列。" },
      { en: "Preparing a simple one-sheet Excel view from pasted JSON.", zh: "从粘贴的 JSON 生成简单单表 Excel 视图。" },
    ],
    features: [
      { en: "Flattens nested objects into dot-notation columns.", zh: "把嵌套对象展平为点号列名。" },
      { en: "Uses the union of keys across records as the header row.", zh: "以所有记录键的并集作为表头行。" },
      { en: "Stores array values as JSON strings and reports row and column counts.", zh: "把数组值存为 JSON 字符串，并显示行列数。" },
    ],
    faq: [
      { q: { en: "Can I choose how arrays are handled?", zh: "可以选择数组处理方式吗？" }, a: { en: "No. Arrays are always serialized as a JSON string in a single cell.", zh: "不能。数组始终以 JSON 字符串写入单个单元格。" } },
      { q: { en: "What JSON shapes are accepted?", zh: "接受哪些 JSON 结构？" }, a: { en: "Only an array of objects. A top-level object, array of arrays, or malformed item produces an error.", zh: "只接受对象数组；顶层对象、数组的数组或非对象元素都会报错。" } },
      { q: { en: "Are booleans and numbers stored as Excel types?", zh: "布尔值和数字会存为 Excel 类型吗？" }, a: { en: "Simple number strings become numeric cells. Booleans are written as text, and there is no type toggle.", zh: "简单数字字符串会写成数值单元格；布尔值写成文本，工具没有类型开关。" } },
    ],
  },

  "video-to-gif": {
    privacyMode: "local",
    inputFormats: ["mp4", "webm", "mov", "mkv", "avi", "flv", "wmv", "3gp"],
    outputFormats: ["gif"],
    maxFileSize: "500MB",
    relatedSlugs: ["gif-to-video", "video-trim", "video-compress", "video-resize", "video-extract-audio"],
    description: { en: "Convert one video into an animated GIF in your browser with FFmpeg. Set the frame rate and GIF width, then download the result.", zh: "在浏览器中用 FFmpeg 把单个视频转为动画 GIF。可设置帧率与 GIF 宽度，然后下载结果。" },
    intro: {
      en: "Video to GIF encodes one video into an animated GIF using FFmpeg WASM in your browser. It samples frames at the frame rate you choose and scales the picture to the GIF width you enter, then writes a looping GIF file. The whole input is converted; there are no start or end time fields on this page.",
      zh: "视频转 GIF 工具通过浏览器内的 FFmpeg WASM，把单个视频编码为动画 GIF。它会按你选择的帧率采样画面，并按填写的 GIF 宽度缩放，再写出循环播放的 GIF 文件。转换覆盖整个输入文件，本页没有起止时间输入框。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Set the FPS slider between 5 and 30 (default 10) and the GIF width in pixels (default 360, minimum 120).", zh: "把 FPS 滑块设在 5 到 30 之间（默认 10），并填写 GIF 宽度像素值（默认 360，最小 120）。" },
      { en: "Click Run tool, then download the GIF. The GIF loops automatically; use video-trim first if you only want a short segment.", zh: "点击「运行工具」，随后下载 GIF。生成的 GIF 会自动循环；若只需短片段，可先用 video-trim 裁剪。" },
    ],
    useCases: [
      { en: "Making a short animated preview for a README or landing page.", zh: "为 README 或落地页制作简短动画预览。" },
      { en: "Turning a screen recording into a GIF for a support ticket.", zh: "把屏幕录制转为 GIF 用于工单说明。" },
      { en: "Creating a small looping reaction clip at 10 fps and 360 pixels wide.", zh: "以 10 fps、360 像素宽制作小型循环动画片段。" },
    ],
    features: [
      { en: "Frame-rate slider from 5 to 30 fps and a configurable GIF width in pixels.", zh: "帧率滑块 5 到 30 fps，GIF 宽度可按像素设置。" },
      { en: "Produces a looping GIF with FFmpeg WASM in the browser, without uploading the video.", zh: "使用浏览器内的 FFmpeg WASM 生成循环 GIF，不上传视频。" },
      { en: "Single-file, whole-clip conversion; GIF has no audio track.", zh: "单文件、整段转换；GIF 不含音轨。" },
    ],
    faq: [
      { q: { en: "Can I convert only part of the video?", zh: "能只转换视频的一部分吗？" }, a: { en: "Not in this tool. Video to GIF converts the whole file. Trim the segment first with video-trim, then convert the shorter MP4 to GIF.", zh: "本工具不能。视频转 GIF 会转换整个文件。请先用 video-trim 截取片段，再把较短的 MP4 转为 GIF。" } },
      { q: { en: "Why is my GIF file so large?", zh: "为什么 GIF 体积很大？" }, a: { en: "GIF stores each frame as a 256-color image without modern video compression. Lower the FPS, reduce the GIF width, and use a shorter clip to keep the size manageable.", zh: "GIF 每帧都存为 256 色图像，没有现代视频压缩。降低 FPS、减小 GIF 宽度并使用较短视频可控制体积。" } },
      { q: { en: "Does the GIF include sound?", zh: "GIF 包含声音吗？" }, a: { en: "No. GIF is an image format and has no audio track. Convert the clip to MP4 with gif-to-video or use a video editor if you need sound.", zh: "不包含。GIF 是图像格式，没有音轨。需要声音时请用 gif-to-video 转为 MP4 或使用视频编辑器。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. FFmpeg WASM decodes and encodes the GIF inside your browser; the source video stays on your device.", zh: "不会。FFmpeg WASM 在浏览器内解码并编码 GIF，源视频留在你的设备上。" } },
    ],
  },

  "gif-to-video": {
    privacyMode: "local",
    inputFormats: ["gif"],
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-to-gif", "video-compress", "video-resize", "video-trim", "video-extract-audio"],
    description: { en: "Convert one animated GIF to an MP4 video in your browser with FFmpeg. The output is a silent H.264 MP4.", zh: "在浏览器中用 FFmpeg 把单个动画 GIF 转为 MP4 视频，输出为无声 H.264 MP4。" },
    intro: {
      en: "GIF to Video converts one animated GIF into an MP4 file using FFmpeg WASM in your browser. The GIF frames are encoded as H.264 video with a pixel format compatible with common players, and fast start is enabled for web playback. There are no format, frame-rate, or loop controls; the output is a silent MP4.",
      zh: "GIF 转视频工具通过浏览器内的 FFmpeg WASM，把单个动画 GIF 转换为 MP4 文件。GIF 帧会被编码为 H.264 视频，使用常见播放器兼容的像素格式，并启用 fast start 以便网页播放。界面没有格式、帧率或循环选项，输出为无声 MP4。",
    },
    howToSteps: [
      { en: "Choose one .gif file.", zh: "选择一个 .gif 文件。" },
      { en: "Click Run tool. FFmpeg reads the GIF frames and encodes an MP4.", zh: "点击「运行工具」，FFmpeg 读取 GIF 帧并编码为 MP4。" },
      { en: "Play the video to check the result, then download the MP4.", zh: "播放视频确认结果后下载 MP4。" },
    ],
    useCases: [
      { en: "Shrinking a large animated GIF to an MP4 for faster web loading.", zh: "把较大的动画 GIF 转为 MP4，加快网页加载。" },
      { en: "Turning a GIF tutorial into a video file for a platform that does not accept GIF.", zh: "把 GIF 教程转为不接受 GIF 的平台可用的视频文件。" },
      { en: "Converting an animated logo GIF to a compact MP4 for a presentation.", zh: "把动画 Logo GIF 转为紧凑 MP4 用于演示。" },
    ],
    features: [
      { en: "Encodes GIF frames as H.264 MP4 with fast start enabled.", zh: "把 GIF 帧编码为 H.264 MP4，并启用 fast start。" },
      { en: "Single-file conversion in the browser with FFmpeg WASM, without uploading the GIF.", zh: "使用浏览器内的 FFmpeg WASM 单文件转换，不上传 GIF。" },
      { en: "Silent output — GIF files carry no audio to preserve.", zh: "输出无声文件，GIF 本身不含可保留的音频。" },
    ],
    faq: [
      { q: { en: "Can I choose WebM instead of MP4?", zh: "能选择 WebM 而不是 MP4 吗？" }, a: { en: "No. This workspace always outputs MP4 with the libx264 encoder. Convert the GIF here first, then use video-convert to make a WebM copy if needed.", zh: "不能。本工作区始终使用 libx264 编码输出 MP4。可先在此转换 GIF，再用 video-convert 制作 WebM 副本。" } },
      { q: { en: "Can I change the frame rate or loop the result?", zh: "能修改帧率或让结果循环吗？" }, a: { en: "No. The tool encodes the GIF's own frame sequence without exposing frame-rate or loop controls. Set loop playback in the player or HTML video tag if you want it to repeat.", zh: "不能。工具按 GIF 自身帧序列编码，没有帧率或循环控件。如需重复播放，请在播放器或 HTML video 标签中设置循环。" } },
      { q: { en: "Why is the MP4 smaller than the GIF?", zh: "为什么 MP4 比 GIF 小？" }, a: { en: "GIF stores each frame as an indexed-color image with limited inter-frame compression, while H.264 compresses motion across frames. For longer animations the difference is usually substantial, though the exact ratio depends on the content.", zh: "GIF 每帧存为索引色图像，帧间压缩有限；H.264 会跨帧压缩运动信息。较长动画的差距通常明显，具体比例取决于内容。" } },
      { q: { en: "Does transparency carry over?", zh: "透明区域会保留吗？" }, a: { en: "No. The MP4 uses yuv420p, which has no alpha channel, so transparent GIF areas become solid color. Composite the animation over a chosen background before converting if that matters.", zh: "不会。MP4 使用不含 Alpha 通道的 yuv420p，GIF 透明区域会变为纯色。若透明效果很重要，请先合成到选定背景上再转换。" } },
      { q: { en: "Is my GIF uploaded?", zh: "GIF 会上传吗？" }, a: { en: "No. FFmpeg WASM processes the GIF locally in your browser and the MP4 is created on your device.", zh: "不会。FFmpeg WASM 在浏览器本地处理 GIF，MP4 在你的设备上生成。" } },
    ],
  },
};
