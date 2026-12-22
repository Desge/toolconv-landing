// 首批内容 - PDF 工具（compress-pdf / merge-pdf / split-pdf / pdf-to-word）
import type { ToolContent } from "./tool-content";

export const PDF_CONTENT: Record<string, ToolContent> = {
  "compress-pdf": {
    privacyMode: "local",
    inputFormats: ["PDF"],
    outputFormats: ["PDF"],
    relatedSlugs: ["merge-pdf", "split-pdf", "pdf-to-word", "pdf-to-jpg", "organize-pdf"],
    description: { en: "Reduce an image-heavy PDF by rendering each page as a compressed image. Choose a level and compare the resulting file size.", zh: "通过把页面渲染成压缩图片，尝试减小以图片为主的 PDF。选择压缩级别，再比较文件大小。" },
    intro: {
      en: "This tool renders each page to a JPEG and rebuilds the PDF from those images. It is useful when you only need a readable copy of a scan. The output has no selectable text, active links, or editable form fields. An already compact or mostly text-based file can end up larger.",
      zh: "工具把每页渲染成 JPEG 图片，再用这些图片重新生成 PDF。它适合把扫描件压缩成一份用于阅读的副本。输出中的文字无法选中，链接和表单也不再可交互。原本已压缩或以文字为主的文件，处理后可能反而变大。",
    },
    howToSteps: [
      { en: "Choose one PDF. Start with Standard for a scan you need to send or upload.", zh: "选择一个 PDF。要发送或上传扫描件时，可以先试用「标准」。" },
      { en: "Click Compress PDF and compare the before and after sizes in the result.", zh: "点击「压缩 PDF」，在结果区比较处理前后的大小。" },
      { en: "Download and check the smallest text at normal reading size. Re-run from the original with Light for sharper detail or Maximum if the file is still too large.", zh: "下载后按正常阅读大小检查最小的文字。需要更清晰的细节时，用原文件再试「轻度」。如果文件仍太大，可试用「最大」。" },
    ],
    faq: [
      { q: { en: "Can I keep searchable text?", zh: "能保留可搜索的文字吗？" }, a: { en: "This tool exports image-only pages at every level. If recipients need to search, select, or copy text, keep the original PDF for that purpose.", zh: "三种压缩级别都会导出纯图片页面。如果对方需要搜索、选择或复制文字，请保留原 PDF。" } },
      { q: { en: "What changes between the three levels?", zh: "三种压缩级别有何不同？" }, a: { en: "Light and Standard use the same render scale with different JPEG quality. Maximum lowers both the render scale and JPEG quality.", zh: "轻度和标准采用相同的渲染比例，区别在于 JPEG 质量。最大级别会同时调低渲染比例和 JPEG 质量。" } },
    ],
  },
  "merge-pdf": {
    privacyMode: "local",
    inputFormats: ["PDF"],
    outputFormats: ["PDF"],
    relatedSlugs: ["split-pdf", "organize-pdf", "compress-pdf", "jpg-to-pdf", "page-numbers"],
    description: { en: "Combine two or more PDFs into one file. Reorder the inputs before merging to control where each document starts.", zh: "把两个或更多 PDF 合成一个文件。合并前可以调整文件顺序，控制每份文档的起始页。" },
    intro: {
      en: "Merge PDF copies every page of each source into one new PDF. The file list controls the order of documents, while each source keeps its internal page order. For individual-page reordering, use Organize PDF.",
      zh: "PDF 合并工具会复制每份文件的所有页面，生成一个新的 PDF。文件列表决定文档之间的先后顺序，各文档内部页序保持原样。如需调整单页顺序，可以使用 PDF 页面整理工具。",
    },
    howToSteps: [
      { en: "Choose at least two PDF files and check their page counts in the list.", zh: "选择至少两个 PDF 文件，并核对列表中的页数。" },
      { en: "Use the up and down buttons to reorder the files. Remove any file you do not want included.", zh: "用上移和下移按钮调整文件顺序，移除不需要合并的文件。" },
      { en: "Click Merge PDFs and download merged.pdf. Open it to check the page count and where each document starts.", zh: "点击「合并 PDF」并下载 merged.pdf。打开文件，核对总页数和各文档的起始页。" },
    ],
    useCases: [
      { en: "For a two-page cover and a three-page attachment, put the cover first. The download has five pages and the attachment begins on page three.", zh: "把两页封面放在三页附件前面，合并结果应有五页，附件从第三页开始。" },
    ],
    faq: [
      { q: { en: "Will the output keep my bookmarks or digital signatures?", zh: "合并后能保留书签或数字签名吗？" }, a: { en: "The tool copies pages into a fresh document. Keep the originals if you need their document-level bookmarks or valid digital signatures.", zh: "工具会复制页面并新建文档。需要使用原文件的文档书签或有效数字签名时，请保留原件。" } },
      { q: { en: "Why does a PDF show a read error?", zh: "为什么某个 PDF 显示读取失败？" }, a: { en: "A damaged or encrypted input can prevent the tool from reading its pages. Check that each input opens and use readable, unencrypted copies for the merge.", zh: "文件损坏或加密都可能导致页面无法读取。请确认各文件可以打开，并用可读取、未加密的副本进行合并。" } },
    ],
  },
  "split-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["merge-pdf", "organize-pdf", "compress-pdf", "pdf-to-jpg", "rotate-pdf"],
    intro: {
      en: "Split PDF divides one PDF into smaller PDFs with three modes. Every page creates one file per page; Ranges accepts comma-separated ranges such as 1-2, 3-4 and creates one PDF per range; Extract takes comma-separated page numbers such as 1, 3 and puts the selected pages into one PDF.\n\nPages are copied from the source with pdf-lib. When several files are produced, each can be downloaded individually or packed into a ZIP. There is no thumbnail preview, range-plan preview, bookmark rewriting, or overlap check, and page numbers refer to physical page order starting at 1.",
      zh: "拆分 PDF 用三种模式把一个 PDF 拆成多个较小文件：「每页拆分」每一页生成一个文件；「页码范围」接受 1-2, 3-4 这类逗号分隔范围，每个范围生成一个 PDF；「提取页面」接受 1, 3 这类页码列表，把所选页面放进一个 PDF。\n\n页面通过 pdf-lib 从源文件复制；产生多个文件时可逐个下载或打包为一个 ZIP。工具没有缩略图预览、拆分方案预览、书签重写或范围重叠检查；页码从 1 开始，按文件中的物理页序计。",
    },
    howToSteps: [
      { en: "Choose one PDF and check its page count.", zh: "选择一个 PDF 并核对页数。" },
      { en: "Pick Every page, Ranges, or Extract, then enter ranges or page numbers when needed.", zh: "选择「每页拆分」「页码范围」或「提取页面」，按需填写范围或页码。" },
      { en: "Select Split PDF and download the single result or multiple files as a ZIP.", zh: "点击「拆分 PDF」，下载单个结果或把多个文件作为 ZIP 下载。" },
    ],
    useCases: [
      { en: "Splitting a document into one PDF per page.", zh: "把文档拆成每页一个 PDF。" },
      { en: "Extracting selected pages such as 1, 3, 5 into one file.", zh: "把 1、3、5 等指定页面提取到一个文件。" },
      { en: "Creating one PDF for each range in a comma-separated list.", zh: "按逗号分隔的范围列表为每段生成一个 PDF。" },
    ],
    features: [
      { en: "Three split modes: every page, page ranges, and selected-page extraction.", zh: "三种拆分模式：每页拆分、页码范围与提取页面。" },
      { en: "Copies source pages with pdf-lib and names outputs after the source file.", zh: "用 pdf-lib 复制源页面，并按源文件名命名输出。" },
      { en: "Lets you download multiple output PDFs individually or as a ZIP.", zh: "多个输出 PDF 可逐个下载或打包为 ZIP。" },
    ],
    faq: [
      { q: { en: "How do I enter multiple ranges?", zh: "多个范围怎么输入？" }, a: { en: "Use commas for separate ranges and hyphens for a span: 1-2, 3-4 creates two files, one per range. A single page can be written as 7.", zh: "用逗号分隔多个范围，用连字符表示连续区间：1-2, 3-4 会生成两个文件；单页可写为 7。" } },
      { q: { en: "How is Extract different from Ranges?", zh: "「提取页面」与「页码范围」有何区别？" }, a: { en: "Extract takes individual page numbers and combines them into one PDF. Ranges creates a separate PDF for each listed range.", zh: "「提取页面」接收单个页码并合并为一个 PDF；「页码范围」为每个列出的范围各生成一个 PDF。" } },
      { q: { en: "Are thumbnails or bookmarks shown?", zh: "会显示缩略图或保留书签吗？" }, a: { en: "No. The workspace only shows the file name and page count; it does not render thumbnails or rewrite document-level bookmarks.", zh: "不会。工作区只显示文件名和页数，不渲染缩略图，也不重写文档级书签。" } },
    ],
  },
  "organize-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["merge-pdf", "split-pdf", "rotate-pdf", "crop-pdf", "page-numbers"],
    intro: {
      en: "The organize PDF workspace reorders or removes pages from one PDF by editing a page-order text field. After you choose a file, the field is filled with the current order; enter comma-separated page numbers or ranges, and leave out pages you want removed. Quick buttons fill original, reverse, odd, or even order.\n\nEach page can appear only once, and pages outside the document cause an error. The tool copies the resulting pages into a new PDF and downloads it as <name>_organized.pdf. It has no thumbnails, drag-and-drop, per-page rotation, duplicate, or insert-from-another-PDF controls.",
      zh: "整理 PDF 工作区通过编辑「页面顺序」文本框来重排或删除单个 PDF 的页面。选择文件后文本框会自动填入当前顺序；可输入逗号分隔的页码或范围，省略不需要的页面。快捷按钮可填入原顺序、倒序、奇数页或偶数页。\n\n每个页面只能出现一次，页码超出文档范围会报错。工具把结果页面复制到新 PDF，下载为 <文件名>_organized.pdf。界面没有缩略图、拖拽、逐页旋转、复制页面或从其他 PDF 插入页面的功能。",
    },
    howToSteps: [
      { en: "Choose one PDF; the page-order field fills with its default sequence.", zh: "选择一个 PDF，页面顺序框会填入默认序列。" },
      { en: "Edit the order with page numbers or ranges, or use Original, Reverse, Odd, or Even.", zh: "用页码或范围编辑顺序，或点击「原顺序」「倒序」「奇数页」「偶数页」。" },
      { en: "Select Create Organized PDF and download <name>_organized.pdf.", zh: "点击「生成整理后的 PDF」并下载 <文件名>_organized.pdf。" },
    ],
    useCases: [
      { en: "Removing selected pages by omitting their page numbers.", zh: "省略页码以删除不需要的页面。" },
      { en: "Reversing the order of a document.", zh: "把文档页序整体倒排。" },
      { en: "Keeping only odd or even pages from a scan.", zh: "只保留扫描件的奇数页或偶数页。" },
    ],
    features: [
      { en: "Page-order text field accepts comma-separated pages and ranges.", zh: "页面顺序文本框支持逗号分隔的页码与范围。" },
      { en: "One-click original, reverse, odd, and even presets.", zh: "提供原顺序、倒序、奇数页、偶数页一键预设。" },
      { en: "Rejects duplicate or out-of-range page numbers and downloads a new PDF.", zh: "拒绝重复或越界页码，并下载新 PDF。" },
    ],
    faq: [
      { q: { en: "How do I remove a page?", zh: "怎样删除页面？" }, a: { en: "Omit its number from the page-order field. Only the pages listed in the field are copied to the output PDF.", zh: "在页面顺序框中省略该页码即可；输出 PDF 只包含框中列出的页面。" } },
      { q: { en: "Can I rotate or duplicate a page here?", zh: "可以在这里旋转或复制页面吗？" }, a: { en: "No. This tool only reorders and removes pages; use Rotate PDF for rotation.", zh: "不可以。本工具只重排和删除页面；旋转请使用旋转 PDF。" } },
      { q: { en: "What happens if I repeat a page number?", zh: "重复填写页码会怎样？" }, a: { en: "The tool reports an error because each page can appear only once in the order.", zh: "工具会报错，因为每个页面在顺序中只能出现一次。" } },
    ],
  },
  "edit-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["organize-pdf", "watermark-pdf", "sign-pdf", "page-numbers", "merge-pdf"],
    intro: {
      en: "Edit PDF adds one line of text to a PDF page or to every page. Enter the annotation text, choose One page with a page number or All pages, set X position (0–100% left to right), Y from bottom (0–100% bottom to top), font size, and color.\n\nThe text is drawn in Helvetica directly on the page content and saved as <name>_edited.pdf. There are no whiteout, redaction, highlight, shape, freehand, annotation-layer, flatten, or page-preview controls; existing page content is not removed.",
      zh: "编辑 PDF 可为指定一页或全部页面添加一行文字。输入标注文字，选择「指定页面」并填写页码或选择「全部页面」，设置 X 位置（0–100%，从左到右）、距底部 Y（0–100%，从下到上）、字号和颜色。\n\n文字以 Helvetica 直接绘制在页面内容上，并保存为 <文件名>_edited.pdf。工具没有涂白、永久涂黑、高亮、形状、自由绘制、批注图层、扁平化或页面预览控件，也不会删除原有页面内容。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Enter the text, choose one page or all pages, and set page number, X, Y, size, and color.", zh: "输入文字，选择指定页面或全部页面，并设置页码、X、Y、字号和颜色。" },
      { en: "Select Create Edited PDF and download <name>_edited.pdf.", zh: "点击「生成编辑后的 PDF」并下载 <文件名>_edited.pdf。" },
    ],
    useCases: [
      { en: "Stamping a short status label such as Approved on a page.", zh: "在页面上添加「已确认」等简短状态文字。" },
      { en: "Placing a reference note at a chosen position on every page.", zh: "在每页指定位置添加参考备注。" },
      { en: "Adding a visible text marker to one page of a PDF.", zh: "在 PDF 某一页添加可见文字标记。" },
    ],
    features: [
      { en: "Adds one text line to a selected page or all pages.", zh: "为指定页面或全部页面添加一行文字。" },
      { en: "Uses percentage X/Y placement, font size 6–96, and a color picker.", zh: "使用百分比 X/Y 定位、6–96 字号和颜色选择器。" },
      { en: "Saves the edited PDF locally as <name>_edited.pdf.", zh: "在本地保存为 <文件名>_edited.pdf。" },
    ],
    faq: [
      { q: { en: "Can I redact or white out existing content?", zh: "可以涂黑或涂白原有内容吗？" }, a: { en: "No. The tool only draws new text on top; it does not remove, cover, or redact existing text or graphics.", zh: "不可以。工具只在页面上绘制新文字，不会删除、遮盖或永久涂黑原有文字和图形。" } },
      { q: { en: "Can I add more than one annotation or move it later?", zh: "可以添加多条标注或之后移动吗？" }, a: { en: "No. Each run adds one text string at the chosen position and produces a new PDF; there is no annotation layer to edit afterward.", zh: "不可以。每次运行只在指定位置添加一段文字并生成新 PDF，没有可在之后编辑的批注图层。" } },
      { q: { en: "What do X and Y percentages measure?", zh: "X、Y 百分比按什么计算？" }, a: { en: "X runs left to right and Y runs from the bottom of the page upward, both as a percentage of page width or height. Values are clamped inside a small edge margin.", zh: "X 从左到右、Y 从页面底部向上，均为页面宽度或高度的百分比；数值会被限制在边缘留白以内。" } },
    ],
  },
  "watermark-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["protect-pdf", "edit-pdf", "organize-pdf", "page-numbers", "sign-pdf"],
    intro: {
      en: "Watermark PDF draws a text watermark on every page of one PDF. Set the text, choose a Sans serif, Serif, or Mono font, adjust size, rotation (0–360°), opacity (0.05–0.8), and color, then pick center, four corner positions, or tile mode.\n\nThe watermark is written as PDF text using the chosen standard font and saved as <name>_watermarked.pdf. It is text-only: there are no image or logo watermarks, page-range scopes, behind-content layering, or live preview.",
      zh: "PDF 水印为一个 PDF 的每一页绘制文字水印。可设置水印文字，选择无衬线、衬线或等宽字体，调整字号、旋转（0–360°）、透明度（0.05–0.8）和颜色，再选择居中、四个角落之一或铺满模式。\n\n水印以所选标准字体写入 PDF 文本，并保存为 <文件名>_watermarked.pdf。工具只支持文字水印，没有图片或 Logo 水印、页码范围、置于内容下方或实时预览。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Enter watermark text and set font, size, rotation, opacity, color, and position.", zh: "输入水印文字，并设置字体、字号、旋转、透明度、颜色和位置。" },
      { en: "Select Add Watermark and download <name>_watermarked.pdf.", zh: "点击「添加水印」并下载 <文件名>_watermarked.pdf。" },
    ],
    useCases: [
      { en: "Stamping CONFIDENTIAL across every page of a draft.", zh: "在草稿每一页添加 CONFIDENTIAL 水印。" },
      { en: "Adding a diagonal gray mark to a shared document.", zh: "为共享文档添加斜向灰色标记。" },
      { en: "Tiling a faint text watermark over every page.", zh: "在每页重复铺设淡色文字水印。" },
    ],
    features: [
      { en: "Applies a text watermark to every page of the selected PDF.", zh: "为所选 PDF 的每一页添加文字水印。" },
      { en: "Offers three font families, rotation, opacity, color, five positions, and tile mode.", zh: "提供三种字体、旋转、透明度、颜色、五个位置与铺满模式。" },
      { en: "Saves the result locally as <name>_watermarked.pdf.", zh: "在本地保存为 <文件名>_watermarked.pdf。" },
    ],
    faq: [
      { q: { en: "Can I watermark only page 1 or a page range?", zh: "可以只给第 1 页或某个范围加水印吗？" }, a: { en: "No. The watermark is applied to all pages; there is no page-scope selector.", zh: "不可以。水印会应用到全部页面，界面没有页码范围选择器。" } },
      { q: { en: "Can I upload a PNG logo as a watermark?", zh: "可以上传 PNG Logo 作为水印吗？" }, a: { en: "No. Only text watermarks in standard PDF fonts are supported.", zh: "不可以。工具只支持使用标准 PDF 字体的文字水印。" } },
      { q: { en: "Does the watermark remove or hide the original text?", zh: "水印会删除或隐藏原文吗？" }, a: { en: "No. The watermark and original text are drawn separately; the original selectable text remains in the PDF.", zh: "不会。水印与原文分别绘制，原有可选择文字仍保留在 PDF 中。" } },
    ],
  },
  "rotate-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["organize-pdf", "split-pdf", "merge-pdf", "crop-pdf", "page-numbers"],
    intro: {
      en: "Rotate PDF adds a single rotation to every page of one PDF. Choose 90°, 180°, or 270°; the angle is added to each page's current rotation and saved as <name>_rotated_<angle>.pdf.\n\nRotation uses pdf-lib page rotation metadata, so it stays lossless, but it always applies to all pages. There are no per-page or range controls, counterclockwise options, or thumbnail preview.",
      zh: "旋转 PDF 为一个 PDF 的全部页面统一增加一个旋转角度。选择 90°、180° 或 270°，角度会累加到各页当前旋转值上，并保存为 <文件名>_rotated_<角度>.pdf。\n\n旋转通过 pdf-lib 的页面旋转元数据实现，保持无损，但始终应用到全部页面。工具没有逐页或范围选择、逆时针选项或缩略图预览。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Pick 90°, 180°, or 270°.", zh: "选择 90°、180° 或 270°。" },
      { en: "Select Rotate PDF and download <name>_rotated_<angle>.pdf.", zh: "点击「旋转 PDF」并下载 <文件名>_rotated_<角度>.pdf。" },
    ],
    useCases: [
      { en: "Rotating a sideways scan by 90 degrees.", zh: "把横倒的扫描件旋转 90 度。" },
      { en: "Turning an upside-down document by 180 degrees.", zh: "把倒置文档旋转 180 度。" },
      { en: "Rotating a whole PDF by 270 degrees for a different page orientation.", zh: "把整个 PDF 旋转 270 度以调整页面朝向。" },
    ],
    features: [
      { en: "Adds 90°, 180°, or 270° to all pages of a PDF.", zh: "为 PDF 全部页面增加 90°、180° 或 270° 旋转。" },
      { en: "Uses page rotation metadata so page content is not re-encoded.", zh: "使用页面旋转元数据，不重新编码页面内容。" },
      { en: "Names the download with the source file name and chosen angle.", zh: "下载文件名包含源文件名与所选角度。" },
    ],
    faq: [
      { q: { en: "Can I rotate only one page or a range?", zh: "可以只旋转某一页或某个范围吗？" }, a: { en: "No. The selected angle is applied to every page in the document.", zh: "不可以。所选角度会应用到文档全部页面。" } },
      { q: { en: "Is the rotation lossless?", zh: "旋转是无损的吗？" }, a: { en: "Yes. It changes page rotation metadata rather than redrawing the page image or vector content.", zh: "是。工具修改页面旋转元数据，不会重绘页面图像或矢量内容。" } },
      { q: { en: "What happens if I rotate a page that is already rotated?", zh: "对已有旋转的页面再次旋转会怎样？" }, a: { en: "The new angle is added to the existing rotation modulo 360 degrees.", zh: "新角度会与原有旋转相加后对 360 度取模。" } },
    ],
  },
  "page-numbers": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["organize-pdf", "watermark-pdf", "edit-pdf", "merge-pdf", "split-pdf"],
    intro: {
      en: "Add Page Numbers stamps a page number on every page of one PDF. Choose a start number, font size (6–72), color, one of four formats (digits, Page N, N / total, or - N -), and one of nine positions from top, middle, or bottom left, center, or right.\n\nThe number is drawn in Helvetica on each page and saved as <name>_numbered.pdf. There is no page-range selection, skip-front-matter option, custom token field, or font choice; the total in the N / total format is the document's full page count.",
      zh: "添加页码为单个 PDF 的每一页添加页码。可设置起始数字、字号（6–72）、颜色、四种格式之一（纯数字、Page N、N / 总页数、- N -）以及九个位置之一（上、中、下 × 左、中、右）。\n\n页码以 Helvetica 绘制到各页，并保存为 <文件名>_numbered.pdf。工具没有范围选择、跳过前页、自定义 token 输入框或字体选择；N / 总页数格式中的总数为文档完整页数。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Set start number, font size, color, format, and position.", zh: "设置起始数字、字号、颜色、格式和位置。" },
      { en: "Select Add Page Numbers and download <name>_numbered.pdf.", zh: "点击「添加页码」并下载 <文件名>_numbered.pdf。" },
    ],
    useCases: [
      { en: "Adding bottom-center page numbers to a report.", zh: "为报告添加底部居中页码。" },
      { en: "Starting numbering at a value other than 1.", zh: "从非 1 的数字开始编号。" },
      { en: "Using the Page N or N / total label format for easier citation.", zh: "使用 Page N 或 N / 总页数格式便于引用。" },
    ],
    features: [
      { en: "Applies numbers to every page with four format buttons and nine positions.", zh: "使用四种格式按钮与九个位置为每页添加编号。" },
      { en: "Configurable start number, font size, and color.", zh: "可设置起始数字、字号和颜色。" },
      { en: "Saves locally as <name>_numbered.pdf using standard PDF text.", zh: "使用标准 PDF 文本在本地保存为 <文件名>_numbered.pdf。" },
    ],
    faq: [
      { q: { en: "Can I skip the cover page?", zh: "可以跳过封面吗？" }, a: { en: "No. Every page receives a number; there is no skip or page-range option.", zh: "不可以。每一页都会添加编号，界面没有跳过或范围选项。" } },
      { q: { en: "How does N / total handle a custom start number?", zh: "自定义起始数字时 N / 总页数如何显示？" }, a: { en: "N starts at your chosen number while total is the document's full page count, so the first page may read 5 / 10 when starting at 5.", zh: "N 从所选数字开始，而总数是文档完整页数；例如起始数字为 5 时，第一页显示 5 / 10。" } },
      { q: { en: "Can I type a custom format like Page {page} of {total}?", zh: "可以输入类似 Page {page} of {total} 的自定义格式吗？" }, a: { en: "No. Only the four preset format buttons are available.", zh: "不可以。界面只提供四个预设格式按钮。" } },
    ],
  },
  "crop-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["organize-pdf", "split-pdf", "rotate-pdf", "edit-pdf", "merge-pdf"],
    intro: {
      en: "Crop PDF trims every page of one PDF by entering top, right, bottom, and left margins in PDF points. The values default to 36 points per side and can be filled with the 0, 18, 36, or 72 pt preset buttons.\n\nThe same margins are applied to all pages by updating each page's CropBox; the underlying content is not deleted. If the resulting width or height would be under 20 points, the tool reports an error. The download is <name>_cropped.pdf.",
      zh: "裁剪 PDF 通过输入上、右、下、左四个 PDF points 边距来裁剪单个 PDF 的全部页面。默认每边 36 points，也可用 0、18、36、72 pt 预设按钮填入。\n\n相同边距会通过更新每一页的 CropBox 应用到所有页面，底层内容并未被删除；若裁剪后宽或高小于 20 points，工具会报错。下载文件为 <文件名>_cropped.pdf。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Enter Top, Right, Bottom, and Left margins in points, or click a preset.", zh: "输入上、右、下、左边距（points），或点击预设。" },
      { en: "Select Crop PDF and download <name>_cropped.pdf.", zh: "点击「裁剪 PDF」并下载 <文件名>_cropped.pdf。" },
    ],
    useCases: [
      { en: "Trimming equal margins from every page of a scan.", zh: "从扫描件每页裁去相同边距。" },
      { en: "Setting a 0.5-inch crop margin (36 points) on all pages.", zh: "为全部页面设置 0.5 英寸（36 points）裁剪边距。" },
      { en: "Reducing visible page bounds by a fixed point value.", zh: "按固定 points 缩小可见页面边界。" },
    ],
    features: [
      { en: "Applies per-side margins in PDF points to every page.", zh: "按 PDF points 设置四边边距并应用到全部页面。" },
      { en: "Includes 0, 18, 36, and 72 pt presets and explains that 72 pt = 1 inch.", zh: "提供 0、18、36、72 pt 预设，并说明 72 pt 等于 1 英寸。" },
      { en: "Rejects crops that leave less than 20 points of width or height.", zh: "裁剪后宽或高不足 20 points 时报错。" },
    ],
    faq: [
      { q: { en: "Does cropping delete content outside the box?", zh: "裁剪会删除框外内容吗？" }, a: { en: "No. It changes the page CropBox; underlying content outside the visible box may remain in the file.", zh: "不会。工具修改页面 CropBox，可见框外的底层内容仍可能保留在文件中。" } },
      { q: { en: "Can I use different margins for different pages?", zh: "可以为不同页面设置不同边距吗？" }, a: { en: "No. One set of four margins is applied uniformly to every page.", zh: "不可以。同一组四个边距会统一应用到所有页面。" } },
      { q: { en: "What unit are the margins in?", zh: "边距单位是什么？" }, a: { en: "PDF points, where 72 points equals 1 inch. For example, 36 points is half an inch.", zh: "PDF points，其中 72 points 等于 1 英寸；例如 36 points 为半英寸。" } },
    ],
  },
  "sign-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["protect-pdf", "watermark-pdf", "edit-pdf", "organize-pdf", "page-numbers"],
    intro: {
      en: "Sign PDF adds a typed text signature or an uploaded PNG/JPG signature image to one page or all pages. A typed signature uses italic Helvetica with adjustable font size, color, opacity, and an optional date line; an image signature uses 8–70% of the page width and adjustable opacity.\n\nChoose one of five positions (bottom-right, bottom-left, top-right, top-left, or center) and download <name>_signed.pdf. The tool does not draw handwritten strokes, offer script fonts, create cryptographic digital signatures, or support drag-and-release placement.",
      zh: "签名 PDF 可为指定一页或全部页面添加文字签名，或上传 PNG/JPG 签名图片。文字签名使用斜体 Helvetica，可调字号、颜色、透明度和可选日期行；图片签名可设页面宽度的 8–70% 及透明度。\n\n可从五个位置（右下、左下、右上、左上、居中）选择，并下载 <文件名>_signed.pdf。工具不提供手写笔迹、手写体字体、加密数字签名或拖放定位。",
    },
    howToSteps: [
      { en: "Choose one PDF.", zh: "选择一个 PDF。" },
      { en: "Pick Typed signature or Image signature and enter text or upload an image.", zh: "选择「文字签名」或「图片签名」，输入文字或上传图片。" },
      { en: "Set page scope, position, size, color, and opacity, then select Create Signed PDF.", zh: "设置页面范围、位置、尺寸、颜色和透明度，再点击「生成签名 PDF」。" },
    ],
    useCases: [
      { en: "Adding a typed name and date to the last page of a form.", zh: "在表单最后一页添加姓名与日期。" },
      { en: "Placing a scanned signature image in a bottom-right corner.", zh: "把签名图片放到右下角。" },
      { en: "Repeating a signature mark on every page of a short document.", zh: "在短文档每一页重复签名标记。" },
    ],
    features: [
      { en: "Supports typed text signatures and uploaded PNG/JPG signature images.", zh: "支持文字签名与上传 PNG/JPG 签名图片。" },
      { en: "Offers one-page or all-pages scope and five fixed positions.", zh: "支持指定页面或全部页面以及五个固定位置。" },
      { en: "Adds opacity, size, and color controls and saves <name>_signed.pdf.", zh: "提供透明度、尺寸与颜色控制，并保存为 <文件名>_signed.pdf。" },
    ],
    faq: [
      { q: { en: "Can I draw my signature with the trackpad?", zh: "可以用触控板手写签名吗？" }, a: { en: "No. Only a typed signature or an uploaded image is supported.", zh: "不可以。工具只支持文字签名或上传签名图片。" } },
      { q: { en: "Is this a cryptographic digital signature?", zh: "这是加密数字签名吗？" }, a: { en: "No. It is a visual text or image mark placed on the page; it does not create a certificate-based digital signature.", zh: "不是。它只是放置在页面上的文字或图片标记，不生成基于证书的数字签名。" } },
      { q: { en: "Can I drag and resize the signature freely?", zh: "可以自由拖动和缩放签名吗？" }, a: { en: "No. You choose one of five preset positions and set the image width percentage or text font size.", zh: "不可以。只能选择五个预设位置之一，并设置图片宽度百分比或文字字号。" } },
    ],
  },
  "protect-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["unlock-pdf", "sign-pdf", "watermark-pdf", "compress-pdf", "organize-pdf"],
    intro: {
      en: "Protect PDF encrypts one PDF with a password entered and confirmed in the form. Choose AES-256 or RC4 encryption, and decide whether printing, copying, and editing are allowed; printing is allowed by default while copying and editing are off.\n\nThe tool sets a single open password and derives the owner password from it; there is no separate owner-password field. Output is <name>_protected.pdf. Permission flags depend on the PDF reader, and the page recommends using a strong password because they are not a replacement for access controls.",
      zh: "加密 PDF 用表单中输入并确认的密码加密单个 PDF。可选择 AES-256 或 RC4 加密算法，并设置是否允许打印、复制和编辑；默认允许打印，复制和编辑关闭。\n\n工具使用一个打开密码，并基于它派生所有者密码，界面没有单独的所有者密码字段。输出为 <文件名>_protected.pdf。权限标记取决于 PDF 阅读器是否支持，页面也建议使用强密码，并说明权限不能替代访问控制。",
    },
    howToSteps: [
      { en: "Choose one PDF and enter the password twice (at least 4 characters).", zh: "选择一个 PDF，并输入两次密码（至少 4 个字符）。" },
      { en: "Choose AES-256 or RC4 and set the printing, copying, and editing permissions.", zh: "选择 AES-256 或 RC4，并设置打印、复制和编辑权限。" },
      { en: "Select Protect PDF and download <name>_protected.pdf.", zh: "点击「加密 PDF」并下载 <文件名>_protected.pdf。" },
    ],
    useCases: [
      { en: "Encrypting a PDF before sending it by email.", zh: "通过邮件发送前加密 PDF。" },
      { en: "Blocking copying of a document while allowing printing.", zh: "禁止复制文档但允许打印。" },
      { en: "Creating a password-protected copy for storage.", zh: "创建带密码保护的存储副本。" },
    ],
    features: [
      { en: "Adds password encryption with AES-256 or RC4 algorithm choice.", zh: "支持 AES-256 或 RC4 算法选择的密码加密。" },
      { en: "Password confirmation and show-password toggle in the form.", zh: "表单提供确认密码与显示密码选项。" },
      { en: "Permission checkboxes for printing, copying, and editing, processed locally.", zh: "提供打印、复制、编辑权限复选框，全程本地处理。" },
    ],
    faq: [
      { q: { en: "Does the tool support a separate owner password?", zh: "支持单独设置所有者密码吗？" }, a: { en: "No. The form has password and confirm-password fields only; the owner password is derived from the same password.", zh: "不支持。表单只有密码和确认密码字段，所有者密码由同一密码派生。" } },
      { q: { en: "Which algorithm should I choose?", zh: "应该选择哪种算法？" }, a: { en: "AES-256 is the default and the stronger modern option. RC4 is available for compatibility but is legacy encryption.", zh: "AES-256 是默认且更强的现代选项；RC4 为兼容性保留，但属于旧式加密。" } },
      { q: { en: "Can the permissions stop copying completely?", zh: "权限能彻底阻止复制吗？" }, a: { en: "No. Permission flags rely on reader support. Use a strong password as the primary protection and treat permissions as a deterrent.", zh: "不能。权限标记依赖阅读器支持；请以强密码作为主要保护，把权限视为辅助限制。" } },
    ],
  },
  "unlock-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["pdf"],
    maxFileSize: "100MB",
    relatedSlugs: ["protect-pdf", "compress-pdf", "merge-pdf", "split-pdf", "pdf-to-word"],
    intro: {
      en: "Unlock PDF removes password protection from a PDF when you enter the correct password. Choose one protected PDF, enter its password, and the workspace decrypts it locally and downloads <name>_unlocked.pdf.\n\nThe tool does not crack or recover unknown passwords, has no separate user/owner password mode, and warns that some uncommon encryption types may not be supported. Only unlock PDFs you own or are authorized to access.",
      zh: "解锁 PDF 在输入正确密码后移除 PDF 的密码保护。选择一个受保护的 PDF，输入密码，工作区会在本地解密并下载 <文件名>_unlocked.pdf。\n\n工具不会破解或找回未知密码，没有单独的 user/owner 密码模式，并提示部分非常规加密类型可能不受支持。请只解锁你拥有或有权访问的 PDF。",
    },
    howToSteps: [
      { en: "Choose one protected PDF.", zh: "选择一个受保护的 PDF。" },
      { en: "Enter the PDF password and use Show password if needed.", zh: "输入 PDF 密码，必要时点击「显示密码」。" },
      { en: "Select Unlock PDF and download <name>_unlocked.pdf.", zh: "点击「解锁 PDF」并下载 <文件名>_unlocked.pdf。" },
    ],
    useCases: [
      { en: "Removing a password from a statement you need to search.", zh: "移除月结单密码以便搜索。" },
      { en: "Unlocking a PDF before using another local tool.", zh: "使用其他本地工具前先解锁 PDF。" },
      { en: "Creating an unencrypted copy of a document you own.", zh: "为自有文档创建无密码副本。" },
    ],
    features: [
      { en: "Decrypts a protected PDF locally when the password is known.", zh: "在知道密码时本地解密受保护的 PDF。" },
      { en: "Requires a password and includes a show-password toggle.", zh: "必须输入密码，并提供显示密码切换。" },
      { en: "Saves the unlocked result as <name>_unlocked.pdf.", zh: "把解锁结果保存为 <文件名>_unlocked.pdf。" },
    ],
    faq: [
      { q: { en: "Can it unlock a PDF if I forgot the password?", zh: "忘记密码可以解锁吗？" }, a: { en: "No. The tool needs the correct password and does not crack encryption.", zh: "不可以。工具需要正确密码，不破解加密。" } },
      { q: { en: "Does it support both user and owner passwords?", zh: "支持用户密码和所有者密码吗？" }, a: { en: "There is one PDF password field; enter whichever password the document accepts.", zh: "界面只有一个 PDF 密码字段，请输入该文档可接受的密码。" } },
      { q: { en: "What if the unlock fails?", zh: "解锁失败怎么办？" }, a: { en: "Check the password and encryption type. The error notes that a wrong password or an uncommon encryption type may be the cause.", zh: "请检查密码和加密类型；错误提示会说明可能由密码错误或非常规加密类型导致。" } },
    ],
  },
  "ocr-pdf": {
    privacyMode: "local",
    inputFormats: ["pdf"],
    outputFormats: ["txt"],
    maxFileSize: "100MB",
    relatedSlugs: ["pdf-to-word","pdf-to-text","pdf-to-excel","edit-pdf","compress-pdf"],
    intro: {
      en: "ToolConv's OCR PDF tool renders each page of an uploaded PDF locally and runs Tesseract.js (a WebAssembly OCR engine) to recognize printed text. The result is a plain-text preview with --- Page N --- separators that you can copy or download as a .txt file; your PDF is not modified and no searchable text layer is added back into the PDF.\n\nChoose one of three recognition language sets: English, Chinese + English, or Japanese + English. Tesseract language data is downloaded on the first run from jsDelivr and cached by the browser for later runs. Accuracy depends heavily on the scan — clean printed text works best, while handwriting, skewed photos, and low-resolution scans may produce errors. OCR runs on your CPU and can take time on multi-page PDFs. Only PDF input is accepted; standalone JPG/PNG images are not supported.",
      zh: "ToolConv 的 OCR PDF 工具会在本地渲染上传 PDF 的每一页，并使用 Tesseract.js（WebAssembly OCR 引擎）识别印刷文字。结果是带 --- Page N --- 分页标记的纯文本预览，可复制或下载为 .txt 文件；原 PDF 不会被修改，也不会向 PDF 写回可搜索文字层。\n\n可选择三种识别语言组合之一：英文、中文 + 英文、日文 + 英文。Tesseract 语言数据会在首次运行时从 jsDelivr 下载，并由浏览器缓存供后续使用。识别准确率高度依赖扫描质量——清晰印刷体效果最好，手写、倾斜拍摄或低分辨率扫描可能出现错误。OCR 在你的 CPU 上运行，处理多页 PDF 可能需要较长时间。仅接受 PDF 文件，不支持单独的 JPG/PNG 图片。",
    },
    howToSteps: [
      { en: "Upload a PDF file (scanned or image-only PDFs benefit most from OCR).", zh: "上传 PDF 文件（扫描版或纯图片 PDF 最适合使用 OCR）。" },
      { en: "Pick a recognition language set: English, Chinese + English, or Japanese + English.", zh: "选择识别语言组合：英文、中文 + 英文或日文 + 英文。" },
      { en: "Select Run OCR; the browser renders each page and Tesseract.js recognizes it locally.", zh: "点击「运行 OCR」；浏览器会渲染每一页并由 Tesseract.js 在本地识别。" },
      { en: "Review, copy, or download the recognized text as a TXT file.", zh: "查看、复制识别文本，或将其下载为 TXT 文件。" },
    ],
    useCases: [
      { en: "Extracting text from an image-only scanned PDF so you can copy and edit it.", zh: "从纯图片扫描 PDF 中提取文本，便于复制和编辑。" },
      { en: "Recovering text from a scanned receipt, invoice, or form for records.", zh: "从扫描的收据、发票或表单中恢复文字归档。" },
      { en: "Getting searchable text out of a scanned English, Chinese, or Japanese document.", zh: "从英文、中文或日文扫描文档中提取可复制文本。" },
      { en: "Creating a quick text transcript of a multi-page scanned handout.", zh: "为多页扫描讲义生成快速文本转录。" },
    ],
    features: [
      { en: "Runs Tesseract.js OCR on rendered PDF pages locally in your browser — the PDF is not uploaded.", zh: "在浏览器内对渲染后的 PDF 页面运行 Tesseract.js OCR——PDF 不会上传。" },
      { en: "Three language sets: English, Chinese + English, or Japanese + English.", zh: "三种语言组合：英文、中文 + 英文、日文 + 英文。" },
      { en: "Shows page-by-page progress while pages are rendered and recognized.", zh: "渲染与识别页面时显示逐页进度。" },
      { en: "Outputs plain text with --- Page N --- markers, with copy and TXT download actions.", zh: "输出带 --- Page N --- 标记的纯文本，支持复制与下载 TXT。" },
    ],
    faq: [
      { q: { en: "Does OCR PDF create a searchable PDF with a text layer?", zh: "OCR PDF 会生成带文字层的可搜索 PDF 吗？" }, a: { en: "No. The tool outputs recognized plain text in the page (with --- Page N --- separators) that you can copy or download as a .txt file. Your original PDF is not changed and no invisible text layer is added to it.", zh: "不会。工具会在页面输出识别出的纯文本（带 --- Page N --- 分页标记），可复制或下载为 .txt 文件。原 PDF 不会被修改，也不会添加不可见文字层。" } },
      { q: { en: "Can I run OCR on a JPG or PNG image?", zh: "能对 JPG 或 PNG 图片做 OCR 吗？" }, a: { en: "No. Only PDF files are accepted. If you have an image, convert it to PDF first (for example with JPG to PDF or PNG to PDF), then upload that PDF.", zh: "不能。本工具只接受 PDF 文件。如果你手上是图片，请先将其转为 PDF（例如使用 JPG 转 PDF 或 PNG 转 PDF），再上传该 PDF。" } },
      { q: { en: "Which languages are supported?", zh: "支持哪些语言？" }, a: { en: "Three options are available: English, Chinese + English, and Japanese + English. Pick the set that matches the document; mixed English/Chinese or English/Japanese documents can use the combined sets.", zh: "提供三种选项：英文、中文 + 英文、日文 + 英文。请选择与文档匹配的组合；中英或日英混排文档可使用组合语言集。" } },
      { q: { en: "How accurate is the OCR, and can it read handwriting?", zh: "OCR 准确率如何？能识别手写吗？" }, a: { en: "Accuracy depends on scan quality. Clean printed text recognizes best; handwriting, skewed phone photos, stains, and low-resolution scans often produce errors. Tesseract is trained mainly on printed text, so cursive or irregular handwriting is not reliably recognized.", zh: "准确率取决于扫描质量。清晰印刷体识别效果最好；手写、倾斜手机拍摄、污渍与低分辨率扫描常会出现错误。Tesseract 主要针对印刷体训练，连笔或不规则手写无法可靠识别。" } },
      { q: { en: "Are my PDF pages uploaded to a server?", zh: "我的 PDF 页面会上传到服务器吗？" }, a: { en: "No. Pages are rendered with pdf.js and recognized with Tesseract.js in your browser; the PDF bytes and recognized text are not sent to ToolConv. The first run downloads Tesseract language data and engine files from jsDelivr, which the browser caches for reuse.", zh: "不会。页面由 pdf.js 在浏览器内渲染，并由 Tesseract.js 在本地识别；PDF 数据与识别文本都不会发送到 ToolConv。首次运行会从 jsDelivr 下载 Tesseract 语言数据与引擎文件，浏览器会缓存以供后续使用。" } },
      { q: { en: "Why does the first OCR run take longer?", zh: "为什么首次 OCR 运行更久？" }, a: { en: "The first run loads the Tesseract engine and language data, then recognition itself is CPU-intensive, especially for many pages. Subsequent runs reuse the cached engine and language data, but long scans can still take a while. Progress is shown page by page.", zh: "首次运行需要加载 Tesseract 引擎与语言数据，识别本身也很耗 CPU，页数多时更明显。后续运行会复用已缓存的引擎与语言数据，但较长的扫描件仍可能需要一些时间。页面会逐页显示进度。" } },
    ],
  },
};
