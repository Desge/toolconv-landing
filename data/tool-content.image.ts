// 首批内容 - 图片工具（image-compress / image-resize / image-crop / image-watermark）
// 由 SEO 内容工程流程批量预生成，每工具唯一，已人工抽检结构。
import type { ToolContent } from "./tool-content";

export const IMAGE_CONTENT: Record<string, ToolContent> = {
  "image-compress": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    relatedSlugs: ["image-resize", "image-crop", "remove-exif", "jpg-to-pdf", "favicon-generator"],
    description: { en: "Re-encode one JPG, PNG, or WebP image. Choose the output format and maximum width, then check the preview and file size.", zh: "重新编码单张 JPG、PNG 或 WebP 图片。选择输出格式和最大宽度，再查看预览和文件大小。" },
    intro: {
      en: "The compressor draws your image onto a browser canvas and exports a new copy. A maximum width reduces the number of pixels while preserving the aspect ratio. The quality slider affects JPG and WebP encoding. PNG output uses lossless encoding, so lowering the slider has no effect on it.",
      zh: "压缩器把图片绘制到浏览器的 Canvas 画布上，再导出副本。设置最大宽度可以减少像素，同时保留宽高比。质量滑块会影响 JPG 和 WebP 编码。PNG 使用无损编码，调低滑块不会改变 PNG 的压缩。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image. Its original dimensions and size appear next to the preview.", zh: "选择一张 JPG、PNG 或 WebP 图片，在预览处查看原始尺寸和文件大小。" },
      { en: "Choose an output format, then set the quality and maximum width. Clear Max width to keep the original width.", zh: "选择输出格式，再设置质量和最大宽度。清空「最大宽度」即可保留原图宽度。" },
      { en: "Click Compress image, compare the size and detail, then select Download image. If the result is too large, try a lower quality or smaller width.", zh: "点击「压缩图片」，比较文件大小和图片细节，再点「下载图片」。如果文件仍然太大，可以调低质量或缩小宽度。" },
    ],
    useCases: [
      { en: "For a form with a 500 KB JPG limit, try 1,200 px and 80% quality for a photo. Check the actual download size and the legibility of fine detail before submitting.", zh: "如果表单只接受 500 KB 以内的 JPG 照片，可以先试用 1,200 像素宽和 80% 画质。提交前查看实际文件大小，并确认细节仍然可辨。" },
    ],
    faq: [
      { q: { en: "How do I keep a transparent background?", zh: "怎样保留透明背景？" }, a: { en: "Export as PNG or WebP. JPG fills transparent areas with white in this tool.", zh: "导出为 PNG 或 WebP。选择 JPG 时，工具会把透明区域填成白色。" } },
      { q: { en: "Why did the output get larger?", zh: "为什么导出的文件更大了？" }, a: { en: "The source may already be well compressed. A different format or a high quality setting can increase the size. Compare the actual sizes shown for the source and result.", zh: "原图可能已经充分压缩。换用其他格式或设置较高质量可能使文件变大。请比较页面上显示的原图和结果大小。" } },
      { q: { en: "How large a file can I try?", zh: "适合处理多大的文件？" }, a: { en: "The workspace recommends one image under 50 MB. Very large pixel dimensions can exhaust browser memory even when the file itself is small.", zh: "工作区建议单张图片低于 50 MB。即使原文件不大，像素尺寸过大也可能耗尽浏览器内存。" } },
    ],
  },
  "image-resize": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    relatedSlugs: ["image-compress", "image-crop", "instagram-grid", "favicon-generator", "image-collage"],
    description: { en: "Set the pixel width and height of a JPG, PNG, or WebP image. Preserve its aspect ratio or export at exact dimensions.", zh: "设置 JPG、PNG 或 WebP 图片的像素宽高。可保持原宽高比，也可按指定尺寸导出。" },
    intro: {
      en: "Image Resizer changes the dimensions of one image at a time. With Keep aspect ratio enabled, changing either dimension updates the other. With it cleared, the browser stretches the image to fill the exact dimensions you enter.",
      zh: "图片尺寸调整工具每次处理一张图片。勾选「保持原始比例」时，修改宽或高会自动更新另一项。取消勾选后，图像会拉伸至你输入的宽高。",
    },
    howToSteps: [
      { en: "Choose a JPG, PNG, or WebP image and check the dimensions shown below the source preview.", zh: "选择一张 JPG、PNG 或 WebP 图片，在原图预览下方核对尺寸。" },
      { en: "Choose the output format and enter the new width or height in pixels. Keep aspect ratio enabled to avoid stretching.", zh: "选择输出格式，再输入目标宽度或高度，单位为像素。勾选「保持原始比例」可避免变形。" },
      { en: "Click Resize image, check the pixel dimensions under Result, and download the image.", zh: "点击「生成新尺寸」，在结果区核对像素尺寸，然后下载图片。" },
    ],
    useCases: [
      { en: "To turn a 4,000 × 3,000 px photo into a 1,200 × 900 px copy, leave Keep aspect ratio enabled and enter 1200 as the width.", zh: "要把 4,000 × 3,000 像素的照片缩小为 1,200 × 900 像素，请勾选「保持原始比例」，并输入宽度 1200。" },
    ],
    faq: [
      { q: { en: "Can I make a rectangular photo square without stretching it?", zh: "怎样把长方形照片变成正方形而不拉伸？" }, a: { en: "Crop a square region with Image Cropper first, then resize that crop to the required width and height.", zh: "先用图片裁剪工具截取正方形区域，再把裁剪后的图片调整到所需尺寸。" } },
      { q: { en: "Will enlarging a small image make details clearer?", zh: "放大小图能让细节更清楚吗？" }, a: { en: "Enlarging interpolates existing pixels. Use a higher-resolution source if the output needs to show more detail.", zh: "放大只会在已有像素之间进行插值。需要展示更多细节时，请使用更高分辨率的原图。" } },
    ],
  },
  "image-crop": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-resize", "image-compress", "image-rotate", "instagram-grid", "favicon-generator"],
    intro: {
      en: "The image cropper cuts a rectangular region from one JPG, PNG, or WebP image using numeric X, Y, width, and height fields. It also provides four quick buttons (1:1, 4:3, 16:9, 9:16) that fill a starting rectangle from the top-left corner of the image.\n\nThe crop uses pixel coordinates, clamps values to the source bounds, and lets you choose the output format and quality before downloading. There is no drag handle, live overlay, custom ratio input, keyboard nudging, or batch crop mode.",
      zh: "图片裁剪工具用一个 JPG、PNG 或 WebP 文件，通过数值 X、Y、宽度和高度字段裁出矩形区域。界面还提供 1:1、4:3、16:9、9:16 四个快捷按钮，从图片左上角填入一个起始裁剪框。\n\n裁剪按像素坐标执行，会把数值限制在源图范围内，并可在下载前选择输出格式和质量。工具没有拖拽手柄、实时选框叠加、自定义比例输入、键盘微调或批量裁剪。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一个 JPG、PNG 或 WebP 图片。" },
      { en: "Enter X, Y, Width, and Height, or click a ratio button to fill a starting box.", zh: "输入起点 X、Y、宽度和高度，或点击比例按钮填入起始裁剪框。" },
      { en: "Choose the output format and quality, select Crop image, and download the result.", zh: "选择输出格式和质量，点击「裁剪图片」，然后下载结果。" },
    ],
    useCases: [
      { en: "Extracting a chart or photo region by known pixel coordinates.", zh: "按已知像素坐标截取图表或照片区域。" },
      { en: "Producing a square or wide crop from a larger image.", zh: "从较大图片裁出方形或宽幅区域。" },
      { en: "Trimming the edges of one screenshot before using it in a document.", zh: "截取单张截图的一部分用于文档。" },
    ],
    features: [
      { en: "Numeric pixel inputs for X, Y, width, and height with bounds clamping.", zh: "以像素数值输入 X、Y、宽度和高度，并自动限制在图片范围内。" },
      { en: "Four quick ratio buttons that fill a starting top-left crop box.", zh: "四个比例快捷按钮，从左上角填入起始裁剪框。" },
      { en: "Choose JPG, PNG, or WebP output and a quality value before exporting.", zh: "导出前可选择 JPG、PNG 或 WebP 以及质量。" },
    ],
    faq: [
      { q: { en: "Can I drag the crop box on the preview?", zh: "可以在预览图上拖动裁剪框吗？" }, a: { en: "No. The crop is defined by the X, Y, Width, and Height number fields and the four ratio buttons; the preview is not interactive.", zh: "不可以。裁剪区域由 X、Y、宽度、高度数值框和四个比例按钮确定，预览图没有交互手柄。" } },
      { q: { en: "Do the ratio buttons always keep the exact ratio?", zh: "比例按钮一定能保持精确比例吗？" }, a: { en: "They start from the full image width and cap the height at the image height. If the source is too short for the chosen ratio, adjust the width or height yourself.", zh: "按钮以图片完整宽度为起点，并把高度限制在图片高度内。若源图高度不足以容纳所选比例，请自行调整宽度或高度。" } },
      { q: { en: "Can I crop several images at once?", zh: "可以批量裁剪多张图片吗？" }, a: { en: "No. The workspace handles one image at a time.", zh: "不可以，工作区一次只处理一张图片。" } },
    ],
  },
  "image-watermark": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-compress", "image-resize", "remove-exif", "image-collage", "image-crop"],
    intro: {
      en: "The image watermark tool overlays a text watermark on one JPG, PNG, or WebP image. You can set the text, font size, rotation from -90° to 90°, opacity, one of six preset colors, one of five positions, or tile mode for repeating the text across the image.\n\nThe watermark uses a bold sans-serif font and is drawn on top of the image; white text also receives a dark outline. The workspace does not support image or logo watermarks, font selection, batch mode, or a preset list of nine positions.",
      zh: "图片水印工具为单张 JPG、PNG 或 WebP 图片叠加文字水印。可设置文字、字号、-90° 到 90° 的旋转角度、透明度、六种预设颜色之一、五个位置之一，或开启铺满模式在整张图片重复水印文字。\n\n水印使用粗体无衬线字体并绘制在图片上方；白色文字还会加深色描边。工作区不支持图片或 Logo 水印、字体选择、批量模式，也没有九位置预设。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一个 JPG、PNG 或 WebP 图片。" },
      { en: "Edit the watermark text and set size, rotation, opacity, color, position, and tile mode.", zh: "编辑水印文字，并设置字号、旋转、透明度、颜色、位置和铺满模式。" },
      { en: "Choose output format and quality, select Add watermark, then download the result.", zh: "选择输出格式和质量，点击「添加水印」，再下载结果。" },
    ],
    useCases: [
      { en: "Adding a copyright line to a preview image before sharing.", zh: "分享前给预览图添加版权文字。" },
      { en: "Repeating a draft label across a photo in tile mode.", zh: "用铺满模式在图片上重复草稿标记。" },
      { en: "Placing a site name in a corner of a product photo.", zh: "把网站名称放到产品图角落。" },
    ],
    features: [
      { en: "Text-only watermark with size, rotation, opacity, color, and position controls.", zh: "纯文字水印，可调字号、旋转、透明度、颜色和位置。" },
      { en: "Five positions plus a tile mode that repeats the text across the canvas.", zh: "五个位置加铺满模式，可在整张画布重复文字。" },
      { en: "Exports to JPG, PNG, or WebP with adjustable quality.", zh: "可按所选质量导出 JPG、PNG 或 WebP。" },
    ],
    faq: [
      { q: { en: "Can I upload a PNG logo as the watermark?", zh: "可以上传 PNG Logo 作为水印吗？" }, a: { en: "No. Only text watermarks are supported.", zh: "不可以。工具只支持文字水印。" } },
      { q: { en: "Can I choose a different font?", zh: "可以选择字体吗？" }, a: { en: "No. The watermark uses a fixed bold sans-serif style.", zh: "不可以。水印使用固定的粗体无衬线字体。" } },
      { q: { en: "Does the preview update before I click Add watermark?", zh: "点击添加水印前会实时预览吗？" }, a: { en: "No. The watermarked result preview appears after you click Add watermark.", zh: "不会。点击「添加水印」后才会显示处理后的预览。" } },
    ],
  },
  "image-rotate": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-crop", "image-resize", "image-compress", "remove-exif", "image-collage"],
    intro: {
      en: "The rotate and flip workspace applies one fixed transform to a single JPG, PNG, or WebP image: 90°, 180°, or 270° clockwise rotation, or a horizontal or vertical flip. The image is redrawn on a canvas and exported in your chosen format and quality.\n\nThere is no free-angle slider, crop-to-visible option, background fill, EXIF orientation toggle, or batch mode. The output format defaults to the source image type and can be changed to JPG, PNG, or WebP.",
      zh: "旋转和翻转工作区对单张 JPG、PNG 或 WebP 图片应用一个固定变换：顺时针旋转 90°、180°、270°，或水平、垂直翻转。图片会在 Canvas 上重绘，并按所选格式和质量导出。\n\n工具没有任意角度滑块、裁掉空白角、背景填充、EXIF 方向开关或批量模式。输出格式默认与源图片类型一致，也可改为 JPG、PNG 或 WebP。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一个 JPG、PNG 或 WebP 图片。" },
      { en: "Pick Rotate 90, Rotate 180, Rotate 270, Flip H, or Flip V.", zh: "选择旋转 90 度、180 度、270 度，或水平翻转、垂直翻转。" },
      { en: "Choose output format and quality, select Apply transform, and download the image.", zh: "选择输出格式和质量，点击「应用旋转/翻转」并下载图片。" },
    ],
    useCases: [
      { en: "Turning a sideways photo upright by 90 degrees.", zh: "把横倒的照片旋转 90 度摆正。" },
      { en: "Flipping a mirrored scan or image horizontally.", zh: "水平翻转镜像扫描件或图片。" },
      { en: "Rotating a phone photo by 180 degrees before sharing.", zh: "分享前把手机照片旋转 180 度。" },
    ],
    features: [
      { en: "Offers 90°, 180°, and 270° rotation plus horizontal and vertical flip.", zh: "提供 90°、180°、270° 旋转及水平、垂直翻转。" },
      { en: "Redraws rotated images at the swapped canvas dimensions so nothing is cropped.", zh: "旋转时按交换后的画布尺寸重绘，不裁切画面。" },
      { en: "Lets you export as JPG, PNG, or WebP with adjustable quality.", zh: "可导出为 JPG、PNG 或 WebP，并调整质量。" },
    ],
    faq: [
      { q: { en: "Can I rotate by an arbitrary angle such as 1.5°?", zh: "可以任意角度（如 1.5°）旋转吗？" }, a: { en: "No. Only 90°, 180°, and 270° rotations plus horizontal and vertical flips are available.", zh: "不可以。工具只提供 90°、180°、270° 旋转以及水平、垂直翻转。" } },
      { q: { en: "Does it normalize EXIF orientation?", zh: "会归一化 EXIF 方向吗？" }, a: { en: "The image is decoded and redrawn onto a canvas, so browser orientation handling is applied to the pixels and the exported file is a fresh image without the original metadata. There is no separate orientation toggle.", zh: "图片会解码并重绘到 Canvas，浏览器会按方向信息绘制像素，导出文件是重新编码的新图片，不含原始元数据；界面没有单独的 EXIF 方向开关。" } },
      { q: { en: "Can I process multiple images in one run?", zh: "可以一次处理多张图片吗？" }, a: { en: "No. The workspace takes one image at a time.", zh: "不可以，工作区一次只处理一张图片。" } },
    ],
  },
  "image-color-palette": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["PNG"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-compress", "image-resize", "image-crop", "svg-editor", "favicon-generator"],
    intro: {
      en: "The color palette extractor finds dominant colors in one JPG, PNG, or WebP image. Pixels are sampled on a small canvas (at most 140 pixels on the long edge), grouped into 24-step RGB buckets, and sorted by how many pixels fall into each bucket. Transparent pixels are skipped.\n\nA slider sets how many colors to return, from 4 to 12 (default 8). Each swatch shows its hex and rgb values, clicking copies the hex code, and Download palette saves a horizontal PNG strip of swatches. There is no k-means clustering, HSL output, CSS export, contrast score, or color locking.",
      zh: "调色板提取器从单张 JPG、PNG 或 WebP 图片中提取主色。工具会在缩小后的画布（长边最多 140 像素）上采样像素，按 24 级 RGB 分桶分组，并按落入各桶的像素数量排序；透明像素会被跳过。\n\n滑块可设置返回 4 到 12 个颜色（默认 8）。每个色块显示 hex 与 rgb 值，点击可复制 hex，点击「下载调色板」可保存横向色块 PNG。工具没有 k-means 聚类、HSL 输出、CSS 导出、对比度评分或颜色锁定。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一个 JPG、PNG 或 WebP 图片。" },
      { en: "Set the color count from 4 to 12 and select Extract colors.", zh: "把颜色数量设为 4–12，点击「提取颜色」。" },
      { en: "Click a swatch to copy its hex value, or select Download palette for image-palette.png.", zh: "点击色块复制 hex，或点击「下载调色板」保存 image-palette.png。" },
    ],
    useCases: [
      { en: "Pulling a few dominant colors from a photo for a design reference.", zh: "从照片中提取少量主色作设计参考。" },
      { en: "Copying a hex color quickly from an image swatch.", zh: "从图片色块快速复制 hex 色值。" },
      { en: "Exporting a simple palette image to share with a collaborator.", zh: "导出一张简单色板图片与协作者共享。" },
    ],
    features: [
      { en: "Returns 4 to 12 dominant colors from downsampled pixels, sorted by pixel count.", zh: "从降采样像素返回 4–12 个主色，并按像素数量排序。" },
      { en: "Shows hex and RGB values with click-to-copy hex codes.", zh: "显示 hex 与 RGB 值，并支持点击复制 hex。" },
      { en: "Downloads the palette as a horizontal PNG swatch strip named image-palette.png.", zh: "可将色板下载为横向 PNG 色块条 image-palette.png。" },
    ],
    faq: [
      { q: { en: "Does it use k-means clustering?", zh: "使用 k-means 聚类吗？" }, a: { en: "No. It groups pixels into fixed 24-level RGB buckets and returns the most populated buckets.", zh: "不使用。工具把像素分到固定的 24 级 RGB 桶中，返回像素最多的桶。" } },
      { q: { en: "Can I export CSS variables or HSL values?", zh: "可以导出 CSS 变量或 HSL 值吗？" }, a: { en: "No. Each swatch shows hex and rgb; the downloadable file is a PNG strip, not CSS.", zh: "不可以。色块只显示 hex 与 rgb，可下载的是 PNG 色块条，不是 CSS。" } },
      { q: { en: "How are transparent pixels handled?", zh: "透明像素如何处理？" }, a: { en: "Pixels with alpha below 128 are ignored when building the color buckets.", zh: "透明度低于 128 的像素不参与颜色分桶。" } },
    ],
  },
  "favicon-generator": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP", "GIF", "SVG"],
    outputFormats: ["PNG"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-resize", "image-crop", "image-compress", "svg-editor", "image-base64"],
    intro: {
      en: "The favicon generator center-crops one image to a square and creates PNG icons at ten sizes: 16, 24, 32, 48, 64, 128, 180, 192, 256, and 512 pixels. Each icon can be downloaded individually by clicking its size.\n\nThe workspace does not create a multi-resolution .ico file, ZIP archive, SVG output, rounded mask, background fill, safe-area guide, or maskable icon padding. Copy head code copies a short HTML snippet with 32×32, 16×16, and 180×180 PNG links plus a manifest link to /site.webmanifest; you must supply that manifest and the matching files yourself.",
      zh: "Favicon 生成器把一张图片居中裁成正方形，并生成 16、24、32、48、64、128、180、192、256、512 像素共十种尺寸的 PNG 图标。点击任意尺寸即可单独下载对应图标。\n\n工作区不生成多分辨率 .ico、ZIP 打包、SVG 输出、圆角遮罩、背景填充、安全区参考线或 maskable 内边距。点击「复制 head 代码」会复制包含 32×32、16×16、180×180 PNG 链接以及 /site.webmanifest 清单链接的 HTML 片段；清单和对应文件需要你自行提供。",
    },
    howToSteps: [
      { en: "Choose one image; a square source works best because the center is cropped to a square.", zh: "选择一张图片；由于会居中裁成正方形，方形源图效果最好。" },
      { en: "Select Generate icons to create the ten PNG sizes locally.", zh: "点击「生成图标」，在本地生成十个尺寸的 PNG。" },
      { en: "Click a size to download it, or use Copy head code to copy the HTML snippet.", zh: "点击尺寸下载对应图标，或点击「复制 head 代码」复制 HTML 片段。" },
    ],
    useCases: [
      { en: "Creating a 32×32 favicon and other common PNG icon sizes from a logo.", zh: "从 Logo 生成 32×32 favicon 及其他常用 PNG 图标尺寸。" },
      { en: "Downloading an apple-touch-icon-sized 180×180 PNG.", zh: "下载 180×180 的 apple-touch-icon 尺寸 PNG。" },
      { en: "Getting a 512×512 PNG source for a PWA icon.", zh: "获取 512×512 的 PWA 图标 PNG 源图。" },
    ],
    features: [
      { en: "Generates ten PNG sizes from 16 to 512 pixels with center-crop to square.", zh: "生成 16 到 512 像素的十种 PNG 尺寸，并居中裁成正方形。" },
      { en: "Provides individual download buttons for every size.", zh: "每个尺寸都有单独的下载按钮。" },
      { en: "Includes a copyable head HTML snippet for 32×32, 16×16, and 180×180 icon links.", zh: "提供可复制的 head 片段，包含 32×32、16×16 和 180×180 图标链接。" },
    ],
    faq: [
      { q: { en: "Does it generate a favicon.ico file or a ZIP?", zh: "会生成 favicon.ico 或 ZIP 吗？" }, a: { en: "No. It produces separate PNG files only; download the sizes you need one by one.", zh: "不会。工具只生成独立的 PNG 文件，需要哪些尺寸请逐个下载。" } },
      { q: { en: "Does it add padding or rounded corners?", zh: "会添加内边距或圆角吗？" }, a: { en: "No. The source is center-cropped to a square and scaled directly to each PNG size with no mask or padding.", zh: "不会。源图会居中裁成正方形后直接缩放到各 PNG 尺寸，不加遮罩或内边距。" } },
      { q: { en: "Is the manifest file included?", zh: "会附带 manifest 文件吗？" }, a: { en: "No. The copied HTML snippet includes a link to /site.webmanifest, but the tool does not create the manifest file.", zh: "不会。复制的 HTML 片段包含指向 /site.webmanifest 的链接，但工具不会生成该清单文件。" } },
    ],
  },
  "screenshot-beautify": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["PNG"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-resize", "image-compress", "image-collage", "image-crop", "image-watermark"],
    intro: {
      en: "The screenshot beautifier places one screenshot on a larger gradient canvas with padding, rounded corners, and a drop shadow. You can adjust padding, corner radius, and shadow strength and choose one of six preset gradient backgrounds.\n\nThe output is always a PNG at the original image size plus twice the padding. There are no macOS or browser frame styles, solid or transparent background options, 2× export setting, or batch mode.",
      zh: "截图美化工具把单张截图放到更大的渐变画布上，添加留白、圆角和阴影。可调节留白、圆角半径和阴影强度，并从六个预设渐变背景中选择一个。\n\n输出始终为 PNG，尺寸等于原图尺寸加上两倍留白。工具没有 macOS 或浏览器窗口边框、纯色或透明背景选项、2× 导出设置或批量模式。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP screenshot.", zh: "选择一张 JPG、PNG 或 WebP 截图。" },
      { en: "Adjust padding, radius, and shadow sliders, then pick a gradient background.", zh: "调整留白、圆角和阴影滑块，再选择渐变背景。" },
      { en: "Select Beautify screenshot and download the PNG result.", zh: "点击「美化截图」并下载 PNG 结果。" },
    ],
    useCases: [
      { en: "Adding a gradient background and shadow to a UI screenshot for a post.", zh: "为文章中的界面截图添加渐变背景和阴影。" },
      { en: "Giving a documentation screenshot a rounded frame.", zh: "为文档截图添加圆角边框。" },
      { en: "Preparing a simple padded PNG hero image from a screen capture.", zh: "把屏幕截图做成带留白的简单 PNG 主图。" },
    ],
    features: [
      { en: "Adds adjustable padding, rounded corners, and a drop shadow.", zh: "添加可调留白、圆角与阴影。" },
      { en: "Offers six preset gradient backgrounds and exports a PNG.", zh: "提供六种预设渐变背景，输出 PNG。" },
      { en: "Works on one image at a time and reports output dimensions and file size.", zh: "一次处理一张图片，并显示输出尺寸与文件大小。" },
    ],
    faq: [
      { q: { en: "Can I export JPG or choose a transparent background?", zh: "可以导出 JPG 或选择透明背景吗？" }, a: { en: "No. Output is always PNG with one of the six gradient backgrounds.", zh: "不可以。输出始终是带六种渐变背景之一的 PNG。" } },
      { q: { en: "Can I add a macOS window or browser frame?", zh: "可以添加 macOS 窗口或浏览器边框吗？" }, a: { en: "No. The tool draws a rounded rectangle and shadow only, without window chrome or a browser bar.", zh: "不可以。工具只绘制圆角矩形和阴影，没有窗口装饰或浏览器栏。" } },
      { q: { en: "Does it support 2× export or batch mode?", zh: "支持 2× 导出或批量模式吗？" }, a: { en: "No. It exports at the source pixel size plus padding, for one image at a time.", zh: "不支持。工具按源图像素尺寸加留白导出，一次只处理一张图片。" } },
    ],
  },
  "image-base64": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP", "GIF", "SVG"],
    outputFormats: ["Data URI", "HTML", "CSS"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-compress", "svg-editor", "favicon-generator", "image-resize", "remove-exif"],
    intro: {
      en: "The image to Base64 tool reads one image file and shows its Data URI (data:image/...;base64,...) in a read-only text box. You can copy the Data URI, download it as image-base64.txt, or copy ready-made HTML and CSS snippets that use the Data URI.\n\nThere is no output-mode dropdown and no raw base64-without-prefix mode. The panel shows the original size and the percentage overhead of the encoded text, but it does not show a 4 KB efficiency warning or enforce a hard 10 MB limit.",
      zh: "图片转 Base64 工具读取一张图片文件，并在只读文本框中显示其 Data URI（data:image/...;base64,...）。可以复制 Data URI、下载为 image-base64.txt，或复制使用该 Data URI 的 HTML 与 CSS 代码片段。\n\n界面没有输出模式下拉框，也不提供去掉前缀的纯 base64 模式。面板显示原文件大小及编码文本相对原文件的体积增幅，但没有 4 KB 效率警告，也没有强制的 10 MB 限制。",
    },
    howToSteps: [
      { en: "Choose one image file.", zh: "选择一张图片文件。" },
      { en: "Select Generate Base64 to read the Data URI locally.", zh: "点击「生成 Base64」，在本地读取 Data URI。" },
      { en: "Copy the Data URI or the HTML/CSS snippet, or download the text file.", zh: "复制 Data URI 或 HTML/CSS 片段，或下载文本文件。" },
    ],
    useCases: [
      { en: "Inlining a small icon as a Data URI in HTML or CSS.", zh: "把小图标以 Data URI 内联进 HTML 或 CSS。" },
      { en: "Getting a data:image string for a library that accepts it.", zh: "获取 data:image 字符串供只接受该格式的库使用。" },
      { en: "Copying an img or background-image snippet that already includes the encoded value.", zh: "复制已包含编码值的 img 或 background-image 片段。" },
    ],
    features: [
      { en: "Converts one browser-readable image file into a Data URI via FileReader.", zh: "通过 FileReader 把一张浏览器可读取的图片转为 Data URI。" },
      { en: "Provides copy buttons for the Data URI, an HTML img tag, and a CSS background-image rule.", zh: "提供 Data URI、HTML img 标签和 CSS background-image 规则的复制按钮。" },
      { en: "Shows encoded size overhead and allows downloading the text as image-base64.txt.", zh: "显示编码体积增幅，并可下载为 image-base64.txt。" },
    ],
    faq: [
      { q: { en: "Can I get raw base64 without the data: prefix?", zh: "可以获取不含 data: 前缀的纯 base64 吗？" }, a: { en: "Not directly. The text box contains the full Data URI; remove the prefix up to the comma yourself if a tool needs only the payload.", zh: "不能直接获取。文本框包含完整 Data URI；若工具只需要载荷，请自行删除逗号前的 data: 前缀。" } },
      { q: { en: "Is there a 10 MB limit?", zh: "有 10 MB 限制吗？" }, a: { en: "No hard 10 MB check is enforced in the workspace; the upload area recommends keeping images under 50 MB.", zh: "工作区没有强制 10 MB 限制；上传区域建议图片不超过 50 MB。" } },
      { q: { en: "Does it warn when a Data URI is too large to inline?", zh: "会提示 Data URI 过大不适合内联吗？" }, a: { en: "No. It only displays the encoded-size percentage; it does not show a size-threshold warning.", zh: "不会。工具只显示编码体积百分比，不提供阈值警告。" } },
    ],
  },
  "image-collage": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-resize", "image-crop", "instagram-grid", "image-compress", "image-watermark"],
    intro: {
      en: "The image collage maker combines multiple images into one even grid. Choose a layout for 2, 3, 4, 6, or 9 images; each cell is square, and photos are center-cropped to fill it. You can set spacing, background color, output format, and quality.\n\nOnly the first images that fit the selected layout are used, and any unused cells keep the background color. The output is capped at a 1600-pixel total width. There is no drag-to-reorder, custom template, corner-radius control, captions, or 2× export.",
      zh: "图片拼贴工具把多张图片组合为规则网格。可选择 2、3、4、6 或 9 张的布局；每个格子为正方形，图片居中裁切填满。可设置间距、背景色、输出格式和质量。\n\n当前布局只使用能容纳的前几张图片，未填满的格子保留背景色；输出总宽度上限为 1600 像素。工具没有拖拽排序、自定义模板、圆角控制、文字说明或 2× 导出。",
    },
    howToSteps: [
      { en: "Choose or drop multiple images.", zh: "选择或拖入多张图片。" },
      { en: "Pick a layout, output format, spacing, quality, and background color.", zh: "选择布局、输出格式、间距、质量和背景色。" },
      { en: "Select Create collage and download the combined image.", zh: "点击「生成拼贴」并下载合成图片。" },
    ],
    useCases: [
      { en: "Combining before-and-after photos into a two-cell collage.", zh: "把前后对比照片拼成两格拼贴。" },
      { en: "Creating a quick 4- or 6-image grid for a social post.", zh: "快速生成 4 格或 6 格图片用于社交发布。" },
      { en: "Building a contact-sheet style overview from several photos.", zh: "把多张照片拼成联系表式总览。" },
    ],
    features: [
      { en: "Five fixed grid layouts for 2, 3, 4, 6, or 9 images with square cover-cropped cells.", zh: "五种固定网格布局（2、3、4、6、9 张），方格居中裁切填满。" },
      { en: "Adjustable spacing, quality, background color, and JPG/PNG/WebP output.", zh: "可调间距、质量、背景色，并支持 JPG/PNG/WebP 输出。" },
      { en: "Uses the first N images for the layout and caps total width at 1600 px.", zh: "按布局使用前 N 张图片，总宽度上限 1600 px。" },
    ],
    faq: [
      { q: { en: "Can I reorder images by dragging them?", zh: "可以拖拽调整图片顺序吗？" }, a: { en: "No. Images are placed in the order selected, and the layout uses the first images that fit.", zh: "不可以。图片按选择顺序排列，布局按顺序使用能容纳的前几张。" } },
      { q: { en: "What happens if I select more images than the layout holds?", zh: "选择的图片超过布局容量会怎样？" }, a: { en: "Extra images are shown dimmed and are not included; the collage uses only the first images up to the layout capacity.", zh: "多余图片会变淡显示且不参与合成；拼贴只使用不超过布局容量的前几张。" } },
      { q: { en: "Can I add rounded corners or captions?", zh: "可以添加圆角或文字说明吗？" }, a: { en: "No. Cells are plain squares with spacing and a background color only.", zh: "不可以。格子只有间距和背景色，不提供圆角或文字说明。" } },
    ],
  },
  "instagram-grid": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-resize", "image-crop", "image-collage", "image-compress", "image-watermark"],
    intro: {
      en: "The Instagram grid maker splits one image into equal rectangular JPEG tiles using a fixed layout: 3×3, 3×2, 3×1, 2×2, or 2×1. Tile dimensions are the source width divided by columns and source height divided by rows, rounded down, so the tool does not force 1080×1080 tiles or add overlap compensation.\n\nEach tile is named instagram-tile-01.jpg and so on in grid order and can be downloaded individually; there is no ZIP download, crop window, or custom tile count.",
      zh: "Instagram 网格工具把一张图片按固定布局切成等大的矩形 JPEG 切片：3×3、3×2、3×1、2×2 或 2×1。切片宽高等于源图宽度除以列数、高度除以行数并向下取整，因此工具不会强制输出 1080×1080，也不做接缝重叠补偿。\n\n切片按网格顺序命名 instagram-tile-01.jpg 等，可逐个下载；没有 ZIP 打包、裁剪窗口或自定义切片数量。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一张 JPG、PNG 或 WebP 图片。" },
      { en: "Choose a grid layout: 3×3, 3×2, 3×1, 2×2, or 2×1.", zh: "选择网格布局：3×3、3×2、3×1、2×2 或 2×1。" },
      { en: "Select Split image, then click each numbered tile to download it.", zh: "点击「拆分图片」，再点击每个编号切片逐个下载。" },
    ],
    useCases: [
      { en: "Splitting a wide image into a 3×1 row of tiles.", zh: "把宽图切成 3×1 横排切片。" },
      { en: "Creating nine numbered tiles for a 3×3 grid layout.", zh: "为 3×3 九宫格生成九个编号切片。" },
      { en: "Cutting one image into four equal tiles with the 2×2 layout.", zh: "用 2×2 布局把图片切成四块等大切片。" },
    ],
    features: [
      { en: "Five fixed grid layouts from 2×1 up to 3×3.", zh: "提供从 2×1 到 3×3 的五种固定网格布局。" },
      { en: "Exports numbered JPEG tiles for individual download.", zh: "输出带编号的 JPEG 切片供逐个下载。" },
      { en: "Runs locally in the browser without uploading the image.", zh: "在浏览器本地拆分，不上传图片。" },
    ],
    faq: [
      { q: { en: "Are tiles always 1080×1080 pixels?", zh: "切片总是 1080×1080 像素吗？" }, a: { en: "No. Tile size is the source dimensions divided by columns and rows, rounded down. Prepare a source large enough if you need larger tiles.", zh: "不是。切片尺寸等于源图尺寸除以列数和行数后向下取整；如需更大切片，请使用更大的源图。" } },
      { q: { en: "Is there a ZIP download or a custom 1×N layout?", zh: "有 ZIP 下载或自定义 1×N 布局吗？" }, a: { en: "No. Only the five listed layouts are available, and each tile is downloaded individually.", zh: "没有。界面只有列出的五种布局，切片需逐个下载。" } },
      { q: { en: "Does it compensate for Instagram gaps between tiles?", zh: "会补偿 Instagram 切片之间的缝隙吗？" }, a: { en: "No. It cuts the source into adjacent rectangles without overlap or gap compensation.", zh: "不会。工具只把源图切成相邻矩形，不做重叠或缝隙补偿。" } },
    ],
  },
  "remove-exif": {
    privacyMode: "local",
    inputFormats: ["JPG", "PNG", "WebP"],
    outputFormats: ["JPG", "PNG", "WebP"],
    maxFileSize: "50MB",
    relatedSlugs: ["image-compress", "image-resize", "image-rotate", "image-watermark", "image-crop"],
    intro: {
      en: "The EXIF remover re-encodes one JPG, PNG, or WebP image by drawing it onto a browser canvas and exporting a fresh file. Because the export is created from pixels, camera model, timestamp, GPS, and other metadata are not carried over. Browser orientation handling is reflected in the drawn pixels.\n\nThe workspace handles one image at a time. There is no orientation checkbox, metadata before/after panel, batch ZIP, or separate quality-only mode; you can choose the output format and quality.",
      zh: "EXIF 移除工具把单张 JPG、PNG 或 WebP 图片绘制到浏览器 Canvas 后重新导出，因此不会携带相机型号、拍摄时间、GPS 等元数据。浏览器解码时的方向处理会体现在绘制后的像素中。\n\n工作区一次处理一张图片，没有方向保留开关、元数据前后对照面板、批量 ZIP 或独立的质量模式；可选择输出格式与质量。",
    },
    howToSteps: [
      { en: "Choose one JPG, PNG, or WebP image.", zh: "选择一张 JPG、PNG 或 WebP 图片。" },
      { en: "Choose the output format and quality.", zh: "选择输出格式和质量。" },
      { en: "Select Remove EXIF and download the re-encoded image.", zh: "点击「移除 EXIF」并下载重新编码的图片。" },
    ],
    useCases: [
      { en: "Removing location and camera metadata before posting a photo.", zh: "发布照片前移除位置与相机元数据。" },
      { en: "Creating a clean copy of a screenshot or scan.", zh: "为截图或扫描图创建不含元数据的副本。" },
      { en: "Re-encoding an image while changing its output format.", zh: "在移除元数据的同时转换输出格式。" },
    ],
    features: [
      { en: "Removes metadata by redrawing the image to a canvas and exporting a new file.", zh: "通过 Canvas 重绘并导出新文件来移除元数据。" },
      { en: "Supports JPG, PNG, and WebP output with adjustable quality.", zh: "支持 JPG、PNG、WebP 输出并调整质量。" },
      { en: "Reports the output dimensions and file size after processing.", zh: "处理完成后显示输出尺寸与文件大小。" },
    ],
    faq: [
      { q: { en: "Can I preserve the EXIF orientation tag selectively?", zh: "可以选择性保留 EXIF 方向标签吗？" }, a: { en: "No. There is no orientation toggle. The image is redrawn and exported without metadata, so the stored file no longer contains an orientation tag.", zh: "不可以，界面没有方向开关。图片会重绘并无元数据导出，输出文件不再包含方向标签。" } },
      { q: { en: "Does it process a whole folder at once?", zh: "可以一次处理整个文件夹吗？" }, a: { en: "No. The workspace accepts one image at a time.", zh: "不可以，工作区一次只接受一张图片。" } },
      { q: { en: "Will removing metadata change image dimensions?", zh: "移除元数据会改变图片尺寸吗？" }, a: { en: "No. The output uses the decoded image's pixel dimensions; only re-encoding format and quality can change size or appearance.", zh: "不会。输出沿用解码后图片的像素尺寸；只有重新编码的格式与质量会影响文件大小或观感。" } },
    ],
  },
  "svg-editor": {
    privacyMode: "local",
    inputFormats: ["SVG"],
    outputFormats: ["SVG", "PNG"],
    relatedSlugs: ["favicon-generator", "image-base64", "image-color-palette", "image-resize", "image-compress"],
    intro: {
      en: "The SVG editor lets you upload an SVG file or paste SVG markup, edit the code in a text area, and see a sanitized live preview. Fill color, stroke color, and stroke width fields are used when inserting one of four basic shapes: rectangle, circle, line, or text.\n\nYou can format or minify the markup, copy the SVG, download edited.svg, or export a PNG at a chosen width from 64 to 4096 pixels with white background and proportional height. Preview sanitization removes scripts, foreignObject, event attributes, and javascript: links. There is no visual path editor, optimizer, unused-def stripping, multi-size preview, or raster-image input.",
      zh: "SVG 编辑器支持上传 SVG 文件或粘贴 SVG 代码，在文本框中编辑并查看经过安全清理的实时预览。填充色、描边色和描边宽度字段用于插入矩形、圆形、线条、文字四种基础形状。\n\n可以对代码格式化或压缩、复制 SVG、下载 edited.svg，或按 64 到 4096 像素的指定宽度导出白底 PNG（高度等比）。预览清理会移除脚本、foreignObject、事件属性和 javascript: 链接。工具没有可视化路径编辑、优化器、未用 defs 清除、多尺寸预览或栅格图片输入。",
    },
    howToSteps: [
      { en: "Upload an .svg file or edit the SVG code directly in the text area.", zh: "上传 .svg 文件，或直接在文本框中编辑 SVG 代码。" },
      { en: "Optionally set fill, stroke, and stroke width and insert a rectangle, circle, line, or text shape.", zh: "按需设置填充、描边和描边宽度，并插入矩形、圆形、线条或文字。" },
      { en: "Format, minify, copy, or download SVG; for PNG, set a width and select Export PNG.", zh: "可格式化、压缩、复制或下载 SVG；导出 PNG 时设置宽度并点击「导出 PNG」。" },
    ],
    useCases: [
      { en: "Making a quick color or stroke change to a small SVG file.", zh: "对小型 SVG 文件快速改填充色或描边。" },
      { en: "Inserting a simple rectangle, circle, line, or text into an SVG.", zh: "向 SVG 中插入简单矩形、圆形、线条或文字。" },
      { en: "Exporting an SVG as a white-background PNG at a specific width.", zh: "把 SVG 按指定宽度导出为白底 PNG。" },
    ],
    features: [
      { en: "Upload or paste SVG code with a sanitized live preview.", zh: "支持上传或粘贴 SVG 代码，并显示安全清理后的实时预览。" },
      { en: "Insert four shape presets using current fill, stroke, and stroke width values.", zh: "使用当前填充、描边和描边宽度插入四种形状预设。" },
      { en: "Format, minify, copy, download SVG, or rasterize to PNG at a custom width.", zh: "可格式化、压缩、复制、下载 SVG，或按自定义宽度栅格化为 PNG。" },
    ],
    faq: [
      { q: { en: "Can I edit paths visually by dragging nodes?", zh: "可以可视化拖拽节点编辑路径吗？" }, a: { en: "No. Editing is text-based: change the markup directly or insert one of the four shape presets.", zh: "不可以。编辑以代码文本为主：可直接修改标记，或插入四种形状预设。" } },
      { q: { en: "Does the editor strip unused defs or round path coordinates?", zh: "会清除未用 defs 或圆整路径坐标吗？" }, a: { en: "No. The Minify button only collapses whitespace between tags; it does not optimize path data or remove unused definitions.", zh: "不会。「压缩」按钮只合并标签间空白，不优化路径数据或删除未使用的定义。" } },
      { q: { en: "Can I upload a PNG or JPG here?", zh: "可以上传 PNG 或 JPG 吗？" }, a: { en: "No. The editor accepts SVG files or pasted SVG markup; PNG export is output-only.", zh: "不可以。编辑器只接受 SVG 文件或粘贴的 SVG 代码，PNG 仅作为导出格式。" } },
    ],
  },
};
