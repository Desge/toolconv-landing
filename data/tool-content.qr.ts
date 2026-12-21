// qr 工具内容 —— 由内容工程并行填充
// 全部本地浏览器处理：生成用 qrcode 库，扫描用 zxing；敏感字段（WiFi 密码、vCard、SMS）绝不上传。
import type { ToolContent } from "./tool-content";

export const QR_CONTENT: Record<string, ToolContent> = {
  "url-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["HTTP", "HTTPS"],
    outputFormats: ["SVG"],
    relatedSlugs: ["qr-code-with-logo", "bulk-qr-code-generator", "qr-code-scanner", "wifi-qr-code-generator"],
    description: { en: "Turn a complete HTTP or HTTPS address into a static QR code. Preview it, copy the encoded address, or download the SVG.", zh: "把完整的 HTTP 或 HTTPS 网址转为静态二维码。可预览、复制编码的网址，或下载 SVG。" },
    intro: {
      en: "The QR code encodes the web address you enter directly. It is useful for sending visitors from a sign, handout, or label to a page you control. A downloaded code keeps its original address, so generate and replace it if the destination URL changes.",
      zh: "二维码会直接编码你填入的网址，适合通过标牌、讲义或标签引导读者打开你管理的网页。下载后的二维码会保留原网址。目标网址变化时，请重新生成并替换原码。",
    },
    howToSteps: [
      { en: "Paste a full address starting with https:// or http:// into Website URL. The preview updates when the address is valid.", zh: "在「网站 URL」中粘贴以 https:// 或 http:// 开头的完整地址。地址有效时会更新预览。" },
      { en: "Keep a dark foreground, a light background, and a clear border for a first print. Copy payload if you need to check the exact encoded address.", zh: "首次打印时使用深色码点、浅色背景，并保留四周空白。要核对实际编码的网址，可以点击「复制内容」。" },
      { en: "Select Download SVG. Before printing a batch, scan a proof with a phone from the expected viewing distance.", zh: "点击「下载 SVG」。批量印刷前，先在预期距离用手机扫描一份样张。" },
    ],
    useCases: [
      { en: "For a handout that links to your event page, try an address such as https://example.com/event and check the preview. Replace it with your own live event address before printing.", zh: "例如要在传单中放活动入口，可先用 https://example.com/event 试用预览，打印前再换成自己的正式活动网址。" },
    ],
    faq: [
      { q: { en: "Will the QR code stop working after I download it?", zh: "二维码下载后会失效吗？" }, a: { en: "The SVG keeps the encoded address. Scanners can read it as long as it remains legible. Opening the page still requires a working destination and network connection.", zh: "SVG 会保留编码网址。只要图案清晰就能扫码识别，而打开页面仍取决于目标网址可用和网络连接。" } },
      { q: { en: "Why did a long address make a denser QR code?", zh: "为什么网址越长，二维码越密？" }, a: { en: "More characters can require a larger grid. Use a short stable address you control where practical, and scan the actual printed size before distributing it.", zh: "字符更多时，二维码可能需要更大的网格。条件允许时，请用自己管理的、稳定的短网址，并按实际印刷尺寸试扫。" } },
    ],
  },

  "wifi-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(ssid/password)"],
    outputFormats: ["svg"],
    relatedSlugs: ["url-qr-code-generator", "vcard-qr-code-generator", "qr-code-with-logo", "bulk-qr-code-generator", "qr-code-scanner"],
    intro: {
      en: "Wi-Fi QR Code Generator encodes a network name, security type, and optional password as a standard WIFI: payload in your browser. You can mark a hidden network, adjust the QR design and error-correction level, preview the code, copy the payload, and download an SVG. The password is encoded locally by the qrcode library and is never uploaded.",
      zh: "Wi-Fi 二维码生成器在浏览器内把网络名称、安全类型与可选密码编码为标准 WIFI: 数据。你可以标记隐藏网络，调整二维码样式与纠错级别，预览二维码、复制内容并下载 SVG。密码由 qrcode 库在本地编码，不会上传。",
    },
    howToSteps: [
      { en: "Enter the exact network name (SSID) as it appears in the device's Wi-Fi list; it is case-sensitive.", zh: "填写与设备 Wi-Fi 列表完全一致的网络名称（SSID），它区分大小写。" },
      { en: "Choose the security type: WPA/WPA2/WPA3, WEP, or open network. Enter the password unless the network is open.", zh: "选择安全类型：WPA/WPA2/WPA3、WEP 或开放网络。非开放网络需填写密码。" },
      { en: "Turn on Hidden network if the router does not broadcast the SSID.", zh: "若路由器不广播 SSID，请勾选「隐藏网络」。" },
      { en: "Optionally change the foreground/background colors, dot style, quiet zone, and error-correction level, then download SVG or copy the payload.", zh: "可按需调整前景色、背景色、码点样式、静区与纠错级别，然后下载 SVG 或复制内容。" },
      { en: "Test the downloaded SVG with a phone camera before printing.", zh: "打印前先用手机相机扫描下载的 SVG 测试。" },
    ],
    useCases: [
      { en: "Printing a guest card in a café so customers can join the Wi-Fi without asking staff for the password.", zh: "在咖啡馆打印访客卡片，顾客无需向店员询问密码即可连接 Wi-Fi。" },
      { en: "Putting a QR sticker in a guest room for visitors.", zh: "在客房放置二维码贴纸供访客使用。" },
      { en: "Sharing a temporary event network with attendees from a printed sign.", zh: "通过打印的标牌向活动参与者分享临时网络。" },
    ],
    features: [
      { en: "Standard WIFI: payload with WPA/WPA2/WPA3, WEP, or open network and an optional hidden-network flag.", zh: "采用标准 WIFI: 数据，支持 WPA/WPA2/WPA3、WEP 或开放网络，并可标记隐藏网络。" },
      { en: "Escapes special characters such as backslash, semicolons, commas, colons, and quotes in the SSID and password.", zh: "自动转义 SSID 与密码中的反斜杠、分号、逗号、冒号与引号等特殊字符。" },
      { en: "SVG preview and download, Copy payload, plus color, dot style, quiet-zone, and error-correction controls.", zh: "支持 SVG 预览与下载、复制内容，并可调整颜色、码点样式、静区与纠错级别。" },
      { en: "All encoding runs locally in the browser — passwords stay on the device.", zh: "全部编码在浏览器本地完成，密码留在设备上。" },
    ],
    faq: [
      { q: { en: "Why won't my phone connect after scanning?", zh: "为什么扫码后手机连不上？" }, a: { en: "The most common causes are a mistyped SSID, the wrong security type, or forgetting the hidden-network flag. Check the SSID character by character, keep WPA/WPA2/WPA3 networks on the WPA option, and enable Hidden network when the router does not broadcast its name.", zh: "常见原因包括 SSID 输入有误、安全类型选错或忘记勾选隐藏网络。请逐字符核对 SSID，WPA/WPA2/WPA3 网络保持选择 WPA 选项，路由器不广播名称时勾选「隐藏网络」。" } },
      { q: { en: "Can I export PNG or JPG instead of SVG?", zh: "能导出 PNG 或 JPG 而不是 SVG 吗？" }, a: { en: "No. The generator downloads an SVG only. You can open the SVG in a vector or image editor and export another format for print if needed.", zh: "不能。生成器只下载 SVG。如需印刷用其他格式，可在矢量或图像编辑器中打开 SVG 后再导出。" } },
      { q: { en: "Does it support enterprise (802.1X/EAP) networks?", zh: "支持企业级（802.1X/EAP）网络吗？" }, a: { en: "No. The form covers WPA/WPA2/WPA3, WEP, and open networks only. Enterprise networks that require a username or certificate are not part of this WIFI: payload.", zh: "不支持。表单仅覆盖 WPA/WPA2/WPA3、WEP 与开放网络，需要用户名或证书的企业级网络不在本 WIFI: 数据范围内。" } },
      { q: { en: "Are my Wi-Fi credentials uploaded?", zh: "我的 Wi-Fi 凭据会被上传吗？" }, a: { en: "No. The WIFI: string is built and encoded into the QR matrix locally by the qrcode library; no network request carries the SSID or password.", zh: "不会。WIFI: 字符串由 qrcode 库在本地生成并编码进二维码矩阵，不会通过网络发送 SSID 或密码。" } },
      { q: { en: "What does the quiet zone control do?", zh: "「静区」控件有什么作用？" }, a: { en: "The quiet zone is the blank margin around the QR matrix. The slider sets 2 to 12 modules; four or more modules is the usual recommendation for reliable scanning, and the preview warns if fewer than four are selected.", zh: "静区是二维码矩阵四周的空白边距。滑块范围为 2 到 12 个模块，通常建议至少 4 个模块以保证识别，选择少于 4 时会显示警告。" } },
    ],
  },
  "vcard-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(contact)"],
    outputFormats: ["svg"],
    relatedSlugs: ["url-qr-code-generator", "wifi-qr-code-generator", "qr-code-with-logo", "email-qr-code-generator", "bulk-qr-code-generator"],
    intro: {
      en: "vCard QR Code Generator encodes one contact as a vCard 4.0 payload: a required full name plus optional phone, email, organization, job title, website, and address. The code is generated locally by the qrcode library, previewed, and downloaded as SVG. Each field holds a single value; the contact data is never uploaded.",
      zh: "vCard 二维码生成器把单个联系人编码为 vCard 4.0 数据：必填的姓名，以及可选的电话、邮箱、组织、职位、网址与地址。二维码由 qrcode 库在本地生成、预览并下载为 SVG。每个字段只保存一个值，联系人数据不会上传。",
    },
    howToSteps: [
      { en: "Enter the full name, which is required.", zh: "填写必填的姓名。" },
      { en: "Optionally add one phone number, one email address, organization, job title, website, and address.", zh: "可选填写一个电话号码、一个邮箱、组织、职位、网址与地址。" },
      { en: "Adjust the QR colors, dot style, quiet zone, or error-correction level if needed.", zh: "可按需调整二维码颜色、码点样式、静区或纠错级别。" },
      { en: "Download SVG or copy the payload, then scan the code with a phone to check how the contact appears.", zh: "下载 SVG 或复制内容，然后用手机扫码检查联系人显示效果。" },
    ],
    useCases: [
      { en: "Printing a contact QR code on a paper business card.", zh: "在纸质名片上印刷联系人二维码。" },
      { en: "Showing a contact code at a conference to exchange details quickly.", zh: "在会议现场展示联系人二维码，快速交换联系方式。" },
      { en: "Adding a contact QR to an email signature or event badge.", zh: "在邮件签名或活动胸牌中加入联系人二维码。" },
    ],
    features: [
      { en: "vCard 4.0 payload (VERSION:4.0) with name, phone, email, organization, title, website, and address fields.", zh: "输出 vCard 4.0 数据（VERSION:4.0），包含姓名、电话、邮箱、组织、职位、网址与地址字段。" },
      { en: "One value per field: TEL, EMAIL, ORG, TITLE, URL, and ADR are included only when filled in.", zh: "每个字段保存一个值：TEL、EMAIL、ORG、TITLE、URL 与 ADR 仅在填写后写入。" },
      { en: "SVG preview and download with design controls for colors, dot style, quiet zone, and error correction.", zh: "支持 SVG 预览与下载，并可调整颜色、码点样式、静区与纠错级别。" },
      { en: "Local qrcode encoding — contact details stay in the browser.", zh: "由 qrcode 库本地编码，联系人信息留在浏览器内。" },
    ],
    faq: [
      { q: { en: "Which vCard version is generated?", zh: "生成的是哪个 vCard 版本？" }, a: { en: "The payload uses vCard 4.0 (VERSION:4.0). It contains BEGIN:VCARD, FN and N with the full name, and optional TEL, EMAIL, ORG, TITLE, URL, and ADR lines.", zh: "数据使用 vCard 4.0（VERSION:4.0），包含 BEGIN:VCARD、写入姓名的 FN 与 N，以及可选的 TEL、EMAIL、ORG、TITLE、URL 与 ADR 行。" } },
      { q: { en: "Can I include multiple phone numbers or email addresses?", zh: "能包含多个电话号码或邮箱吗？" }, a: { en: "No. The form has one phone field and one email field, and the payload writes a single TEL and a single EMAIL. Create a separate QR code for each contact.", zh: "不能。表单只有一个电话字段和一个邮箱字段，数据中只写入一个 TEL 与一个 EMAIL。需要多个联系人时请分别生成二维码。" } },
      { q: { en: "Can I include a contact photo or a company logo?", zh: "能加入联系人头像或公司 Logo 吗？" }, a: { en: "No. This generator does not embed photos and does not accept a logo image. The qr-code-with-logo page encodes website URLs with a centered logo, not vCard payloads.", zh: "不能。本生成器不写入头像，也不接受 Logo 图片；qr-code-with-logo 页面只对网站 URL 叠加居中 Logo，不支持 vCard 数据。" } },
      { q: { en: "Can I export PNG or JPG?", zh: "能导出 PNG 或 JPG 吗？" }, a: { en: "No. The download button produces an SVG file. Convert it in a vector or image editor if a printer or design tool needs a raster image.", zh: "不能。下载按钮只会生成 SVG 文件。印刷或设计工具需要位图时，请在矢量或图像编辑器中转换。" } },
      { q: { en: "Is my contact data uploaded?", zh: "联系人数据会被上传吗？" }, a: { en: "No. The vCard text is assembled and encoded in your browser by the qrcode library; nothing is sent to a server.", zh: "不会。vCard 文本由 qrcode 库在浏览器内拼装并编码，不会发送到服务器。" } },
    ],
  },

  "email-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(email)"],
    outputFormats: ["svg"],
    relatedSlugs: ["url-qr-code-generator", "vcard-qr-code-generator", "sms-qr-code-generator", "phone-qr-code-generator", "qr-code-with-logo"],
    intro: {
      en: "Email QR Code Generator builds a mailto: payload with one recipient address and optional subject and body, then renders it as a QR code in your browser. Scanning the code lets the user open their email client with those fields pre-filled. The payload is encoded locally and downloaded as SVG.",
      zh: "邮箱二维码生成器在浏览器内构建 mailto: 数据，包含一个收件邮箱以及可选的主题与正文，再渲染为二维码。扫码后可打开对方的邮件客户端并预填这些字段。数据在本地编码并下载为 SVG。",
    },
    howToSteps: [
      { en: "Enter the recipient email address. Only one address is accepted.", zh: "填写收件邮箱地址，仅支持一个地址。" },
      { en: "Optionally add a subject and a body template.", zh: "可选填写主题与正文模板。" },
      { en: "Review the preview, adjust colors or error correction if needed, then download SVG or copy the payload.", zh: "检查预览，可按需调整颜色或纠错级别，然后下载 SVG 或复制内容。" },
      { en: "Scan the code with your own phone to confirm the email client opens as expected.", zh: "用自己手机扫码，确认邮件客户端按预期打开。" },
    ],
    useCases: [
      { en: "A support poster with a pre-filled subject line for feedback.", zh: "客服海报上预设主题，便于收集反馈。" },
      { en: "A conference badge that opens an email to a speaker.", zh: "会议胸牌扫码后向演讲者发邮件。" },
      { en: "A receipt invitation to email comments to a manager.", zh: "小票上邀请顾客发邮件给经理提意见。" },
    ],
    features: [
      { en: "mailto: payload with a single recipient plus optional subject and body.", zh: "mailto: 数据包含单个收件人以及可选主题与正文。" },
      { en: "Subject and body are URL-encoded with encodeURIComponent so spaces and special characters survive.", zh: "主题与正文使用 encodeURIComponent 进行 URL 编码，保留空格与特殊字符。" },
      { en: "SVG preview and download with color, dot-style, quiet-zone, and error-correction controls.", zh: "支持 SVG 预览与下载，并可调整颜色、码点样式、静区与纠错级别。" },
      { en: "Local qrcode encoding — email details never leave the browser.", zh: "由 qrcode 库本地编码，邮箱信息不离开浏览器。" },
    ],
    faq: [
      { q: { en: "Does scanning the code send an email automatically?", zh: "扫码会自动发送邮件吗？" }, a: { en: "No. Scanning only opens the user's email client with the recipient, subject, and body filled in. The sender still chooses whether to send it.", zh: "不会。扫码只会打开对方的邮件客户端并填好收件人、主题与正文，是否发送仍由对方决定。" } },
      { q: { en: "Can I send to multiple recipients or add CC/BCC?", zh: "能发给多个收件人或添加抄送/密送吗？" }, a: { en: "No. The form accepts one recipient address and has no CC or BCC fields. Generate a separate QR code for each address.", zh: "不能。表单只接受一个收件地址，也没有抄送或密送字段。需要多个地址时请分别生成二维码。" } },
      { q: { en: "Why do spaces in the body show as %20?", zh: "正文里的空格为什么显示为 %20？" }, a: { en: "The mailto: scheme requires percent-encoding for spaces and special characters. Email clients decode them back when composing the message; you do not need to change anything.", zh: "mailto: 协议要求对空格与特殊字符进行百分号编码。邮件客户端撰写时会自动解码还原，无需额外处理。" } },
      { q: { en: "Can I export PNG or JPG?", zh: "能导出 PNG 或 JPG 吗？" }, a: { en: "No. The generator downloads an SVG file. Export a raster image from an editor if you need PNG or JPG for print.", zh: "不能。生成器只下载 SVG 文件。印刷需要 PNG 或 JPG 时，请在编辑器中导出位图。" } },
      { q: { en: "Is my email address uploaded?", zh: "我的邮箱地址会被上传吗？" }, a: { en: "No. The mailto: string is encoded into the QR matrix locally by the qrcode library; no email address is transmitted.", zh: "不会。mailto: 字符串由 qrcode 库在本地编码进二维码矩阵，邮箱地址不会被传输。" } },
    ],
  },

  "sms-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(phone/message)"],
    outputFormats: ["svg"],
    relatedSlugs: ["phone-qr-code-generator", "email-qr-code-generator", "url-qr-code-generator", "vcard-qr-code-generator", "qr-code-with-logo"],
    intro: {
      en: "SMS QR Code Generator creates a QR code from a phone number and an optional message using the sms: scheme. Scanning the code opens the phone's messaging app with the number and message pre-filled, although how each device handles the sms: payload varies. Encoding happens in the browser with the qrcode library, and the result is downloaded as SVG.",
      zh: "短信二维码生成器使用 sms: 协议，把电话号码与可选短信内容生成为二维码。扫码后会打开手机短信应用并预填号码与正文，但不同设备对 sms: 数据的处理方式存在差异。编码由浏览器内的 qrcode 库完成，结果为 SVG 下载。",
    },
    howToSteps: [
      { en: "Enter the phone number, including the country code where possible.", zh: "填写电话号码，尽量包含国家代码。" },
      { en: "Optionally type the message to pre-fill. Spaces in the number are removed in the payload.", zh: "可选填写预填短信内容。号码中的空格会从数据中移除。" },
      { en: "Download SVG or copy the payload, then scan with a phone to confirm the messaging app opens correctly.", zh: "下载 SVG 或复制内容，再用手机扫码确认短信应用正常打开。" },
    ],
    useCases: [
      { en: "A poster asking customers to text a keyword to a shortcode.", zh: "海报上让顾客向短码发送关键词参与活动。" },
      { en: "An event RSVP card with a pre-filled message such as JOIN.", zh: "活动回复卡，预填“JOIN”等消息。" },
      { en: "A dispatch card letting a technician text ARRIVED on arrival.", zh: "派工卡让技术员到场后发送“ARRIVED”。" },
    ],
    features: [
      { en: "Builds a sms: payload with the number and an optional URL-encoded body parameter.", zh: "构建 sms: 数据，包含号码与可选的 URL 编码正文参数。" },
      { en: "Removes spaces from the phone number before encoding.", zh: "编码前会移除电话号码中的空格。" },
      { en: "SVG preview and download with design and error-correction controls.", zh: "支持 SVG 预览与下载，并可调整样式与纠错级别。" },
      { en: "Local qrcode encoding — phone number and message stay on the device.", zh: "由 qrcode 库本地编码，号码与短信内容留在设备上。" },
    ],
    faq: [
      { q: { en: "Does scanning send the SMS automatically?", zh: "扫码会自动发送短信吗？" }, a: { en: "No. Scanning opens the messaging app with the recipient and message filled in; the user must press Send. Some apps or scanners may only open the app or ignore the body, so test with the phones your audience uses.", zh: "不会。扫码只会打开短信应用并填好收件人与正文，需要用户手动发送。部分应用或扫码器可能只打开应用或忽略正文，请用目标用户常用的手机测试。" } },
      { q: { en: "Why do some phones ignore the pre-filled message?", zh: "为什么有些手机会忽略预填短信？" }, a: { en: "This generator uses the standard sms: scheme with a ?body= parameter. Parsing of that parameter differs across Android and iOS builds. If the message does not appear, keep the message short or use a dedicated smsto: app.", zh: "本生成器使用标准 sms: 协议并通过 ?body= 参数携带正文。不同 Android 与 iOS 版本对该参数的解析并不一致。若正文未出现，可保持内容简短或改用支持 smsto: 的专门应用。" } },
      { q: { en: "Can I send to multiple recipients or include an MMS photo?", zh: "能发给多个收件人或附带彩信图片吗？" }, a: { en: "No. The form accepts one phone number and plain text only. Create one QR code per recipient and keep attachments out of the payload.", zh: "不能。表单只接受一个电话号码和纯文本。需要多个收件人请分别生成二维码，载荷中也不支持附件。" } },
      { q: { en: "Is my phone number uploaded?", zh: "我的手机号会被上传吗？" }, a: { en: "No. The sms: string is assembled and encoded in your browser by the qrcode library; nothing is transmitted.", zh: "不会。sms: 字符串由 qrcode 库在浏览器内拼装并编码，不会传输任何内容。" } },
    ],
  },

  "phone-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(phone)"],
    outputFormats: ["svg"],
    relatedSlugs: ["sms-qr-code-generator", "email-qr-code-generator", "vcard-qr-code-generator", "url-qr-code-generator", "qr-code-with-logo"],
    intro: {
      en: "Phone QR Code Generator turns a phone number into a tel: QR code in your browser. Scanning it may prompt the device to call the number; the exact behavior depends on the scanner and dialer app. The number is encoded locally with the qrcode library and exported as an SVG file.",
      zh: "电话二维码生成器在浏览器内把电话号码转为 tel: 二维码。扫码后设备可能提示拨打该号码，具体行为取决于扫码器与拨号应用。号码由 qrcode 库在本地编码并导出为 SVG 文件。",
    },
    howToSteps: [
      { en: "Enter the phone number, including the country code such as +1 or +86.", zh: "填写电话号码，建议包含 +1、+86 等国家代码。" },
      { en: "Review the preview and optionally adjust colors, dot style, quiet zone, or error-correction level.", zh: "检查预览，可按需调整颜色、码点样式、静区或纠错级别。" },
      { en: "Download SVG or copy the payload, then scan with a phone to confirm the call prompt appears.", zh: "下载 SVG 或复制内容，再用手机扫码确认出现拨打提示。" },
    ],
    useCases: [
      { en: "A service van decal with a quick call QR code.", zh: "服务货车贴纸上的快捷拨号二维码。" },
      { en: "An event poster with a contact number for questions.", zh: "活动海报上的咨询电话二维码。" },
      { en: "A business card or flyer that makes calling easier.", zh: "名片或传单上方便拨打的二维码。" },
    ],
    features: [
      { en: "Produces a tel: payload with spaces removed from the number.", zh: "生成 tel: 数据，并移除号码中的空格。" },
      { en: "SVG preview and download, Copy payload, and design controls for colors, dots, quiet zone, and error correction.", zh: "支持 SVG 预览与下载、复制内容，并可调整颜色、码点样式、静区与纠错级别。" },
      { en: "Runs locally in the browser with the qrcode library — no upload.", zh: "使用 qrcode 库在浏览器本地运行，不上传。" },
    ],
    faq: [
      { q: { en: "Does scanning dial the number automatically?", zh: "扫码会自动拨号吗？" }, a: { en: "No. Some scanners show a call prompt that the user must confirm; others merely display the number or open the dialer. The QR code does not place a call on its own.", zh: "不会。部分扫码器会显示需要用户确认的拨打提示，另一些只显示号码或打开拨号界面。二维码本身不会直接拨出电话。" } },
      { q: { en: "Should I include the country code?", zh: "需要加国家代码吗？" }, a: { en: "Use the international format such as +15551234567 when the code may be scanned by visitors from other countries. Without a country code, a foreign SIM may not route the call correctly.", zh: "若二维码可能被其他国家的访客扫描，请使用 +15551234567 这类国际格式。缺少国家代码时，境外 SIM 卡可能无法正确路由通话。" } },
      { q: { en: "Can it dial an extension or add pauses?", zh: "能拨打分机或加入停顿吗？" }, a: { en: "There are no extension or pause controls. Spaces are stripped from the number, and other punctuation is kept as typed. Test on the target phone if your dialer supports pause characters.", zh: "没有分机或停顿控件。号码中的空格会被移除，其他标点按输入保留。若拨号器支持停顿字符，请先在目标手机测试。" } },
      { q: { en: "Is my phone number uploaded?", zh: "我的手机号会被上传吗？" }, a: { en: "No. The tel: string is encoded into the QR matrix locally by the qrcode library; no number is sent to a server.", zh: "不会。tel: 字符串由 qrcode 库在本地编码进二维码矩阵，号码不会发送到服务器。" } },
      { q: { en: "Can I export PNG or JPG?", zh: "能导出 PNG 或 JPG 吗？" }, a: { en: "No. The generator downloads an SVG file. Convert it with an image editor if you need a raster image.", zh: "不能。生成器只下载 SVG 文件。需要位图时请用图像编辑器转换。" } },
    ],
  },

  "calendar-event-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text(event)"],
    outputFormats: ["svg"],
    relatedSlugs: ["url-qr-code-generator", "vcard-qr-code-generator", "email-qr-code-generator", "qr-code-with-logo", "bulk-qr-code-generator"],
    intro: {
      en: "Calendar Event QR Code Generator encodes an event as an iCalendar VCALENDAR/VEVENT text payload with title, start and end time, optional location, description, timezone, and an all-day option. The payload is generated locally with the qrcode library and downloaded as SVG. Scanner support for raw iCalendar text varies, so some devices may show the payload as text rather than adding the event automatically.",
      zh: "日历事件二维码生成器把事件编码为 iCalendar 的 VCALENDAR/VEVENT 文本数据，包含标题、起止时间、可选地点、描述、时区与全天选项。数据由 qrcode 库在本地生成并下载为 SVG。不同扫码器对原始 iCalendar 文本的支持不一，部分设备可能只显示文本而不会自动添加事件。",
    },
    howToSteps: [
      { en: "Enter the event title and, if needed, a location and description.", zh: "填写事件标题，并按需填写地点与描述。" },
      { en: "Set the start and end time. Turn on All-day event to switch both fields to date inputs.", zh: "设置开始与结束时间。勾选「全天事件」后两个字段会切换为日期输入。" },
      { en: "Enter the timezone name used for the event, for example Asia/Shanghai. Times are written with this TZID rather than converted to UTC.", zh: "填写事件所用时区名称，例如 Asia/Shanghai。时间会按该 TZID 写入，不会转换为 UTC。" },
      { en: "Download SVG or copy the payload, then test scanning with the calendar apps your attendees use.", zh: "下载 SVG 或复制内容，再用目标参与者使用的日历应用扫码测试。" },
    ],
    useCases: [
      { en: "A poster with a code that carries the event details for calendar-aware scanners.", zh: "海报上的二维码携带活动信息，供支持日历识别的扫码器使用。" },
      { en: "A shop-window sign for a seasonal sale with the dates pre-filled.", zh: "橱窗促销招牌，预填活动起止日期。" },
      { en: "An open-house card with the viewing time and address.", zh: "开放看房卡片，包含看房时间与地址。" },
    ],
    features: [
      { en: "Builds a VCALENDAR with VEVENT, UID, DTSTAMP, DTSTART/DTEND, SUMMARY, and optional LOCATION and DESCRIPTION.", zh: "生成包含 VEVENT、UID、DTSTAMP、DTSTART/DTEND、SUMMARY 以及可选 LOCATION 与 DESCRIPTION 的 VCALENDAR。" },
      { en: "Timed events use a TZID from the timezone field; all-day events use DATE values with an exclusive next-day DTEND.", zh: "定时事件使用所填时区的 TZID；全天事件使用 DATE 值，DTEND 为次日（不含当日）。" },
      { en: "Validates that the end is after the start (or not before it for all-day events) and folds long lines for iCalendar formatting.", zh: "校验结束时间晚于开始时间（全天事件不早于开始日期），并按 iCalendar 格式折叠长行。" },
      { en: "SVG preview and download with design and error-correction controls; all encoding stays local.", zh: "支持 SVG 预览与下载，并可调整样式与纠错级别；全部编码在本地完成。" },
    ],
    faq: [
      { q: { en: "Will every phone add the event automatically?", zh: "所有手机都会自动添加事件吗？" }, a: { en: "Not necessarily. The QR code contains raw iCalendar text, and scanner or calendar support varies by device. If a phone only displays the text, copy the payload and import it into a calendar app that accepts iCalendar data.", zh: "不一定。二维码包含原始 iCalendar 文本，扫码器或日历应用的支持因设备而异。若手机只显示文本，可复制内容并导入支持 iCalendar 的日历应用。" } },
      { q: { en: "How are timezones handled?", zh: "时区如何处理？" }, a: { en: "Timed events write DTSTART and DTEND as local date-times with TZID set to the value you enter, such as Asia/Shanghai. They are not converted to UTC, so use a timezone name recognized by the receiving calendar.", zh: "定时事件会把 DTSTART 与 DTEND 写为带 TZID（你填写的时区，如 Asia/Shanghai）的本地日期时间，不会转换为 UTC。请使用接收方日历能识别的时区名称。" } },
      { q: { en: "Can I add a reminder, recurrence, or multiple dates?", zh: "能添加提醒、重复规则或多个日期吗？" }, a: { en: "No. The payload has no VALARM or RRULE and covers one start/end pair. Generate a separate QR code for each occurrence.", zh: "不能。数据不含 VALARM 或 RRULE，只覆盖一组起止时间。每次活动请单独生成二维码。" } },
      { q: { en: "How does the all-day option set the end date?", zh: "全天选项如何设置结束日期？" }, a: { en: "With All-day event checked, DTSTART is the start date and DTEND is the day after the end date you select, which follows iCalendar's exclusive end-date rule. The validation also rejects an end date earlier than the start date.", zh: "勾选「全天事件」后，DTSTART 为开始日期，DTEND 为你所选结束日期的次日，符合 iCalendar 结束日期不含当日的规则。若结束日期早于开始日期也会报错。" } },
      { q: { en: "Is my event information uploaded?", zh: "事件信息会被上传吗？" }, a: { en: "No. The iCalendar text is assembled and encoded in your browser by the qrcode library; nothing is transmitted.", zh: "不会。iCalendar 文本由 qrcode 库在浏览器内拼装并编码，不会传输任何内容。" } },
    ],
  },

  "qr-code-scanner": {
    privacyMode: "local",
    inputFormats: ["png", "jpg", "jpeg", "webp", "camera"],
    outputFormats: ["text", "url"],
    relatedSlugs: ["url-qr-code-generator", "qr-code-with-logo", "vcard-qr-code-generator", "barcode-generator", "wifi-qr-code-generator"],
    intro: {
      en: "QR Code Scanner decodes QR codes from an image file or a live camera feed in your browser. You can upload, drag and drop, or paste a screenshot up to 20 MB, or start the camera and point it at a code. The result shows the decoded text and a label for common payload types, with Copy and, for HTTP or HTTPS URLs, a safe Open link button. Images and camera frames are processed locally.",
      zh: "二维码扫描器在浏览器内从图片文件或摄像头画面解码二维码。你可以上传、拖放或粘贴 20 MB 以内的截图，也可以启动摄像头对准二维码。结果会显示解码文本与常见数据类型标签，并提供「复制」按钮；若内容是 HTTP 或 HTTPS 网址，还会显示安全的「打开链接」按钮。图片与摄像头画面都在本地处理。",
    },
    howToSteps: [
      { en: "Upload a QR image (PNG, JPEG, or WebP up to 20 MB), drag one onto the scanner, or paste a screenshot into the scanner area.", zh: "上传二维码图片（PNG、JPEG 或 WebP，20 MB 以内），拖放到扫描区域，或在扫描区域粘贴截图。" },
      { en: "Alternatively click Start camera and allow camera access. Keep the code steady until a result appears; the camera stops after decoding.", zh: "也可以点击「启动摄像头」并允许访问权限。保持二维码稳定直到出现结果；解码后摄像头会自动停止。" },
      { en: "Review the decoded text and type label, then use Copy or Open link (only shown for HTTP/HTTPS addresses). Links never open automatically.", zh: "查看解码文本与类型标签，再使用「复制」或「打开链接」（仅对 HTTP/HTTPS 地址显示）。链接不会自动打开。" },
    ],
    useCases: [
      { en: "Checking that a QR code you generated actually decodes before printing it.", zh: "发布前验证刚生成的二维码确实可被识别。" },
      { en: "Reading a URL QR code from a poster or screenshot.", zh: "从海报或截图中读取网址二维码。" },
      { en: "Inspecting the raw WIFI:, mailto:, or vCard text behind a code without acting on it automatically.", zh: "查看二维码背后的 WIFI:、mailto: 或 vCard 原始文本，而不会自动执行。" },
    ],
    features: [
      { en: "Decodes QR codes only from images or the camera; common 1D barcodes are not scanned here.", zh: "只从图片或摄像头解码二维码，不扫描常见一维条码。" },
      { en: "Accepts image upload, drag-and-drop, pasted screenshots, and live camera scanning.", zh: "支持图片上传、拖放、粘贴截图与实时摄像头扫描。" },
      { en: "Classifies the result as URL, Wi-Fi network, vCard contact, calendar event, email, SMS, phone number, or plain text.", zh: "把结果归类为网址、Wi-Fi 网络、vCard 联系人、日历事件、邮件、短信、电话号码或纯文本。" },
      { en: "Local decoding with zxing — Copy is always available and Open link is limited to http/https URLs in a new tab.", zh: "使用 zxing 本地解码；始终可复制，打开链接仅限 http/https 网址并在新标签页打开。" },
    ],
    faq: [
      { q: { en: "Can it scan EAN, UPC, Code 128, Data Matrix, or PDF417 barcodes?", zh: "能扫描 EAN、UPC、Code 128、Data Matrix 或 PDF417 条码吗？" }, a: { en: "No. This scanner uses the QR code reader only and does not decode 1D barcodes, Data Matrix, Aztec, or PDF417. Generate 1D labels with barcode-generator or printable-barcode-labels and scan them with a barcode app.", zh: "不能。本扫描器只使用二维码读取器，不解码一维条码、Data Matrix、Aztec 或 PDF417。一维条码请用 barcode-generator 或 printable-barcode-labels 生成，再用条码应用扫描。" } },
      { q: { en: "Does it connect to Wi-Fi or add a contact automatically?", zh: "会自动连接 Wi-Fi 或添加联系人吗？" }, a: { en: "No. The scanner only labels the payload and displays the decoded text. Use Copy to take the WIFI: or vCard string, or scan the code with the phone's own camera app if you want to connect or save a contact.", zh: "不会。扫描器只会标记数据类型并显示解码文本。需要复制 WIFI: 或 vCard 字符串时可使用「复制」，或直接用手机系统相机扫码来连接网络或保存联系人。" } },
      { q: { en: "Why won't the camera start?", zh: "为什么摄像头打不开？" }, a: { en: "Browsers require HTTPS (or localhost) and an explicit camera permission. Allow camera access when prompted, and use image upload if the device or browser blocks camera use.", zh: "浏览器要求 HTTPS（或 localhost）并显式授权摄像头权限。请在提示时允许访问；若设备或浏览器仍禁止使用摄像头，可改用图片上传。" } },
      { q: { en: "Is my image or camera feed uploaded?", zh: "我的图片或摄像头画面会上传吗？" }, a: { en: "No. Images are read locally and camera frames are decoded by zxing inside the browser; neither the image nor the decoded text is sent to a server.", zh: "不会。图片在本地读取，摄像头画面由浏览器内的 zxing 解码，图片与解码文本都不会发送到服务器。" } },
      { q: { en: "Are links opened automatically?", zh: "链接会自动打开吗？" }, a: { en: "No. The Open link button appears only when the decoded value starts with http:// or https://. It opens in a new tab with noopener/noreferrer protection and you review the destination before clicking.", zh: "不会。只有当解码内容以 http:// 或 https:// 开头时才显示「打开链接」。它会在新标签页打开并带 noopener/noreferrer 保护，点击前请核对目标地址。" } },
    ],
  },

  "qr-code-with-logo": {
    privacyMode: "local",
    inputFormats: ["url", "png", "jpg", "jpeg", "webp", "svg"],
    outputFormats: ["svg"],
    relatedSlugs: ["url-qr-code-generator", "vcard-qr-code-generator", "wifi-qr-code-generator", "bulk-qr-code-generator", "qr-code-scanner"],
    intro: {
      en: "QR Code With Logo encodes one HTTP or HTTPS website address and places a logo image in the center of the QR matrix. Upload a PNG, JPEG, WebP, or SVG logo under 2 MB; the logo sits inside a white rounded square at a fixed centered size, and error correction is forced to H whenever a logo is present. Preview the combined SVG, copy the payload, or download the result.",
      zh: "带 Logo 的二维码工具编码单个 HTTP 或 HTTPS 网址，并在二维码矩阵中心放置 Logo 图片。可上传 2 MB 以内的 PNG、JPEG、WebP 或 SVG；Logo 固定在中央白色圆角方块内，尺寸固定，且只要添加 Logo 纠错级别就会强制为 H。可预览合成后的 SVG、复制内容或下载结果。",
    },
    howToSteps: [
      { en: "Enter a complete http:// or https:// website address.", zh: "填写完整的 http:// 或 https:// 网站地址。" },
      { en: "Upload a logo image (PNG, JPEG, WebP, or SVG, up to 2 MB). The logo is embedded in the SVG as a data URL.", zh: "上传 Logo 图片（PNG、JPEG、WebP 或 SVG，2 MB 以内）。Logo 会以 data URL 嵌入 SVG。" },
      { en: "Optionally adjust the foreground/background colors, dot style, or quiet zone. Error correction is automatically H while a logo is attached.", zh: "可按需调整前景色、背景色、码点样式或静区。添加 Logo 时纠错级别自动为 H。" },
      { en: "Download SVG, then scan it at the final printed size to confirm the logo does not block decoding.", zh: "下载 SVG，并按最终打印尺寸扫码确认 Logo 不影响识别。" },
    ],
    useCases: [
      { en: "An event poster with the organizer's logo in the QR code.", zh: "活动海报上的二维码叠加主办方 Logo。" },
      { en: "Product packaging that pairs a website QR with the brand mark.", zh: "产品包装上的官网二维码叠加品牌标识。" },
      { en: "A business card QR with a company logo.", zh: "名片上的二维码叠加公司 Logo。" },
    ],
    features: [
      { en: "Accepts one HTTP/HTTPS URL plus a PNG, JPEG, WebP, or SVG logo up to 2 MB.", zh: "接受单个 HTTP/HTTPS 网址，以及 2 MB 以内的 PNG、JPEG、WebP 或 SVG Logo。" },
      { en: "Places the logo in a fixed centered white box covering 20% of the matrix width and height.", zh: "将 Logo 放在固定的居中白色方块内，宽高各占矩阵的 20%。" },
      { en: "Forces error correction to H when a logo is present and shows a reminder to test at final print size.", zh: "添加 Logo 时强制使用 H 级纠错，并提示按最终打印尺寸试扫。" },
      { en: "Local SVG generation with the qrcode library and no upload of the URL or logo.", zh: "使用 qrcode 库在本地生成 SVG，网址与 Logo 均不上传。" },
    ],
    faq: [
      { q: { en: "Can I change the logo size or position?", zh: "能修改 Logo 的尺寸或位置吗？" }, a: { en: "No. The logo is always centered and occupies 20% of the QR width and height inside a white rounded backing. Only the image itself and the QR colors, dot style, and quiet zone are adjustable.", zh: "不能。Logo 始终居中，在白底圆角方块内占二维码宽度与高度的 20%。可调整的只有图片本身以及二维码颜色、码点样式与静区。" } },
      { q: { en: "Which logo formats and size are accepted?", zh: "支持哪些 Logo 格式与大小？" }, a: { en: "PNG, JPEG, WebP, and SVG files up to 2 MB. Larger files or other formats show an error under the logo field.", zh: "支持 PNG、JPEG、WebP 与 SVG 文件，最大 2 MB。超出大小或其他格式会在 Logo 字段下显示错误。" } },
      { q: { en: "Can I add a logo to a Wi-Fi or vCard QR code?", zh: "能给 WiFi 或 vCard 二维码加 Logo 吗？" }, a: { en: "No. This page accepts website URLs only. The Wi-Fi, vCard, and other generator pages do not include a logo upload control.", zh: "不能。本页只接受网站网址；Wi-Fi、vCard 等其他生成器页面没有 Logo 上传控件。" } },
      { q: { en: "Can I export PNG?", zh: "能导出 PNG 吗？" }, a: { en: "No. The result is downloaded as an SVG. Open it in a vector or image editor to export a PNG or print-ready raster file.", zh: "不能。结果下载为 SVG。可在矢量或图像编辑器中打开并导出 PNG 或适合印刷的位图。" } },
      { q: { en: "Why won't the branded QR code scan?", zh: "为什么带 Logo 的二维码扫不出来？" }, a: { en: "Check the contrast between foreground and background colors, keep at least four modules of quiet zone, and test at the final print size. Very dense URLs also require a larger print; shorten the address if the code still fails.", zh: "请检查前景色与背景色的对比度，保持至少 4 个模块的静区，并按最终打印尺寸测试。网址较长时也需要更大的印刷尺寸；若仍失败可缩短地址。" } },
    ],
  },

  "bulk-qr-code-generator": {
    privacyMode: "local",
    inputFormats: ["text", "csv"],
    outputFormats: ["svg", "zip"],
    relatedSlugs: ["url-qr-code-generator", "qr-code-with-logo", "vcard-qr-code-generator", "printable-barcode-labels", "barcode-generator"],
    intro: {
      en: "Bulk QR Code Generator turns a pasted list of HTTP/HTTPS URLs into a ZIP package of static SVG QR codes in your browser. Paste one URL per line or name,url CSV rows; an optional header row is recognized, up to 100 rows are accepted, and invalid rows are listed and skipped. The ZIP contains one SVG per valid row plus a manifest.csv, and encoding stays local.",
      zh: "批量二维码生成器在浏览器内把粘贴的 HTTP/HTTPS 网址列表转为静态 SVG 二维码 ZIP 包。可每行一个网址，或使用 name,url 的 CSV 行；可选表头会被识别，最多接受 100 行，无效行会列出并跳过。ZIP 中每个有效行对应一个 SVG，另附 manifest.csv，编码全程在本地完成。",
    },
    howToSteps: [
      { en: "Paste plain URLs (one per line) or name,url CSV rows into the text area. The header row name,url is optional.", zh: "在文本框中粘贴纯网址（每行一个）或 name,url 的 CSV 行。表头 name,url 可有可无。" },
      { en: "Check the valid and invalid counts. Invalid rows show their line number and a reason and are skipped.", zh: "查看有效与无效数量。无效行会显示行号与原因，并在生成时跳过。" },
      { en: "Click Generate ZIP and wait for the progress bar. The page shows the first eight previews and downloads toolconv-qr-batch.zip.", zh: "点击「生成 ZIP」并等待进度条完成。页面会显示前 8 个预览并下载 toolconv-qr-batch.zip。" },
    ],
    useCases: [
      { en: "Creating a batch of product-page QR codes from a list of URLs.", zh: "从网址列表批量生成商品页二维码。" },
      { en: "Producing unique check-in SVG codes for an event from a CSV.", zh: "从 CSV 为活动批量生成独立的签到 SVG 二维码。" },
      { en: "Making per-asset QR labels for inventory tracking.", zh: "为资产盘点批量生成二维码标签。" },
    ],
    features: [
      { en: "Accepts plain URLs or name,url CSV rows pasted into the text area, with an optional header row.", zh: "接受粘贴的纯网址或 name,url CSV 行，可选表头行。" },
      { en: "Limits a batch to 100 rows and flags non-HTTP(S) or invalid entries with line numbers.", zh: "单批上限 100 行，并对非 HTTP(S) 或无效条目按行号提示。" },
      { en: "Generates SVG files named <index>-<name>.svg plus manifest.csv inside one ZIP, with previews of the first eight codes.", zh: "在一个 ZIP 内生成 <序号>-<名称>.svg 文件与 manifest.csv，并预览前 8 个二维码。" },
      { en: "All parsing, SVG rendering, and ZIP assembly happen in the browser without upload.", zh: "解析、SVG 渲染与 ZIP 打包全部在浏览器内完成，不上传。" },
    ],
    faq: [
      { q: { en: "Can I upload a CSV, TXT, or Excel file instead of pasting?", zh: "能上传 CSV、TXT 或 Excel 文件而不是粘贴吗？" }, a: { en: "No. The generator reads only the text area. Open your spreadsheet, copy the rows as CSV text, and paste them into the box.", zh: "不能。生成器只读取文本框。请在表格软件中复制 CSV 文本后再粘贴到输入框。" } },
      { q: { en: "Are the output images PNG or SVG?", zh: "输出图片是 PNG 还是 SVG？" }, a: { en: "SVG only. Each valid row produces an SVG QR code and the batch also includes manifest.csv; there is no PNG export option or per-row column mapping.", zh: "只有 SVG。每个有效行生成一个 SVG 二维码，包内另有 manifest.csv；没有 PNG 导出，也没有逐列映射选项。" } },
      { q: { en: "How many codes can I generate at once?", zh: "一次能生成多少个二维码？" }, a: { en: "Up to 100 rows per batch. Rows beyond the limit are reported as invalid and are not included in the ZIP.", zh: "每批最多 100 行。超出上限的行会标记为无效且不会进入 ZIP。" } },
      { q: { en: "How are files named?", zh: "文件如何命名？" }, a: { en: "The first CSV field becomes the name, with plain-URL lines named QR 001, QR 002, and so on. Filenames use a zero-padded index and a sanitized name, for example 001-homepage.svg.", zh: "CSV 第一个字段作为名称，纯网址行依次命名为 QR 001、QR 002 等。文件名包含补零序号与清理后的名称，例如 001-homepage.svg。" } },
      { q: { en: "What happens to invalid rows?", zh: "无效行会怎样？" }, a: { en: "Invalid rows are shown with their line number and reason, such as a missing URL or a non-HTTP protocol, and are skipped when generating. Empty lines are ignored.", zh: "无效行会显示行号与原因（如网址不完整或非 HTTP 协议），生成时会被跳过。空行会被忽略。" } },
    ],
  },

  "barcode-generator": {
    privacyMode: "local",
    inputFormats: ["text"],
    outputFormats: ["png", "svg"],
    relatedSlugs: ["printable-barcode-labels", "gs1-check-digit-calculator", "qr-code-scanner", "bulk-qr-code-generator", "url-qr-code-generator"],
    intro: {
      en: "Barcode Generator renders 1D barcodes — Code 128, Code 39, EAN-13, EAN-8, UPC-A, and ITF-14 — in your browser using bwip-js. You choose a format, enter the data, optionally set foreground and background colors and the human-readable text toggle, then download PNG or SVG. Validation follows each format's length and check-digit rules, and a valid check digit does not prove the number is assigned to your organization.",
      zh: "条码生成器使用 bwip-js 在浏览器内渲染一维条码：Code 128、Code 39、EAN-13、EAN-8、UPC-A 与 ITF-14。选择格式并输入数据后，可设置条码色与背景色以及是否显示可读文字，然后下载 PNG 或 SVG。工具按各格式的长度与校验位规则校验；校验位正确不代表该号码已分配给你的组织。",
    },
    howToSteps: [
      { en: "Choose a barcode format: Code 128, Code 39, EAN-13, EAN-8, UPC-A, or ITF-14.", zh: "选择条码格式：Code 128、Code 39、EAN-13、EAN-8、UPC-A 或 ITF-14。" },
      { en: "Type the data string and check the preview. Errors appear under the data field when the input does not fit the format.", zh: "输入数据串并查看预览。输入不符合格式时，数据字段下方会显示错误。" },
      { en: "Optionally change the Bars and Background colors or turn off Show human-readable text, then click PNG or SVG to download.", zh: "可按需修改条码颜色、背景色或关闭「显示可读文字」，然后点击 PNG 或 SVG 下载。" },
    ],
    useCases: [
      { en: "Generating a Code 128 barcode for an internal warehouse SKU.", zh: "为仓库内部 SKU 生成 Code 128 条码。" },
      { en: "Creating an EAN-13 barcode for retail product packaging.", zh: "为零售商品包装生成 EAN-13 条码。" },
      { en: "Making a UPC-A barcode for a product sold in North America.", zh: "为北美销售的商品制作 UPC-A 条码。" },
    ],
    features: [
      { en: "Six barcode formats rendered locally with bwip-js: Code 128, Code 39, EAN-13, EAN-8, UPC-A, and ITF-14.", zh: "使用 bwip-js 本地渲染六种条码：Code 128、Code 39、EAN-13、EAN-8、UPC-A 与 ITF-14。" },
      { en: "Format checks: Code 128 up to 80 characters, Code 39 uppercased and up to 48 characters, and GS1 Mod-10 check-digit validation for EAN, UPC, and ITF-14.", zh: "格式校验：Code 128 最多 80 字符；Code 39 自动转大写且最多 48 字符；EAN、UPC 与 ITF-14 校验 GS1 Mod-10 校验位。" },
      { en: "Custom bar and background colors, optional human-readable text, and PNG or SVG download.", zh: "可自定义条码与背景颜色、切换可读文字，并下载 PNG 或 SVG。" },
      { en: "All rendering happens in the browser — barcode data is not uploaded.", zh: "全部渲染在浏览器内完成，条码数据不上传。" },
    ],
    faq: [
      { q: { en: "Which format should I choose?", zh: "该选哪种格式？" }, a: { en: "Code 128 is a flexible general-purpose choice for inventory and logistics. Code 39 is limited to A–Z, digits, spaces and a few symbols. EAN-13 and EAN-8 are for retail products, UPC-A for North American retail, and ITF-14 for carton labels.", zh: "Code 128 灵活通用，适合库存与物流；Code 39 仅支持 A–Z、数字、空格与少量符号；EAN-13 与 EAN-8 用于零售商品，UPC-A 用于北美零售，ITF-14 用于外箱标签。" } },
      { q: { en: "How do EAN, UPC, and ITF-14 check digits work?", zh: "EAN、UPC 与 ITF-14 的校验位如何计算？" }, a: { en: "Enter the base digits (12 for EAN-13, 7 for EAN-8, 11 for UPC-A, 13 for ITF-14) and the generator appends the Mod-10 check digit. Enter the full length (13, 8, 12, or 14) and it validates the last digit, reporting the expected check digit if it differs.", zh: "输入基础数字（EAN-13 为 12 位、EAN-8 为 7 位、UPC-A 为 11 位、ITF-14 为 13 位）时生成器会补上 Mod-10 校验位；输入完整长度（13、8、12 或 14 位）时校验末位，若不一致会提示正确校验位。" } },
      { q: { en: "What are the input limits for Code 128 and Code 39?", zh: "Code 128 与 Code 39 的输入限制是什么？" }, a: { en: "Code 128 accepts up to 80 characters and rejects control characters. Code 39 is uppercased automatically, allows A–Z, digits, space, and . - $ / + %, and is limited to 48 characters.", zh: "Code 128 最多 80 个字符，不接受控制字符；Code 39 会自动转为大写，仅允许 A–Z、数字、空格与 . - $ / + %，最多 48 个字符。" } },
      { q: { en: "Can I adjust the bar width or height?", zh: "能调整条宽或条高吗？" }, a: { en: "No. The rendering uses fixed scale, height, and padding settings. The available controls are format, data, colors, and the show-text toggle.", zh: "不能。渲染使用固定的缩放、高度与边距设置，可调项只有格式、数据、颜色与显示文字开关。" } },
      { q: { en: "Is my barcode data uploaded?", zh: "条码数据会被上传吗？" }, a: { en: "No. The barcode is rendered locally by bwip-js in the browser and no data string is transmitted.", zh: "不会。条码由 bwip-js 在浏览器本地渲染，数据串不会传输。" } },
    ],
  },

  "gs1-check-digit-calculator": {
    privacyMode: "local",
    inputFormats: ["text"],
    outputFormats: ["text"],
    relatedSlugs: ["barcode-generator", "printable-barcode-labels", "bulk-qr-code-generator", "qr-code-scanner", "url-qr-code-generator"],
    intro: {
      en: "GS1 Check Digit Calculator computes or validates a Mod-10 check digit for GTIN-8, GTIN-12 (UPC-A), GTIN-13 (EAN-13), GTIN-14, and SSCC-18 identifiers. Choose the standard, enter the base digits to calculate the check digit or the full length to validate an existing last digit, and the tool returns the full value, mode, and validity status. The calculation runs locally in the browser.",
      zh: "GS1 校验位计算器用于计算或验证 GTIN-8、GTIN-12（UPC-A）、GTIN-13（EAN-13）、GTIN-14 与 SSCC-18 的 Mod-10 校验位。选择标准后，输入基础数字可计算校验位，输入完整长度可验证已有末位，工具会返回完整号码、模式与有效性状态。计算在浏览器本地完成。",
    },
    howToSteps: [
      { en: "Choose a standard: GTIN-8, GTIN-12 / UPC-A, GTIN-13 / EAN-13, GTIN-14, or SSCC-18.", zh: "选择标准：GTIN-8、GTIN-12 / UPC-A、GTIN-13 / EAN-13、GTIN-14 或 SSCC-18。" },
      { en: "Enter digits only, with spaces or hyphens allowed as separators. Input the base length to calculate or the full length to validate.", zh: "输入纯数字，空格与连字符可作分隔符。输入基础位数可计算，输入完整位数可验证。" },
      { en: "Click Calculate / validate, review the result table and status, and use Copy full value if needed.", zh: "点击「计算 / 验证」，查看结果表与状态，需要时点击「复制完整号码」。" },
    ],
    useCases: [
      { en: "Checking a list of GTIN-13 product codes before a retailer submission.", zh: "提交零售商前核对一批 GTIN-13 商品码。" },
      { en: "Computing the check digit for a new SSCC-18 carton label.", zh: "为新 SSCC-18 外箱标签计算校验位。" },
      { en: "Validating an existing GTIN-14 identifier from a packaging file.", zh: "验证包装文件中的现有 GTIN-14 标识。" },
    ],
    features: [
      { en: "Five standards: GTIN-8, GTIN-12, GTIN-13, GTIN-14, and SSCC-18.", zh: "支持五种标准：GTIN-8、GTIN-12、GTIN-13、GTIN-14 与 SSCC-18。" },
      { en: "Accepts either the base length to calculate or the total length to validate the existing check digit.", zh: "输入基础位数进行计算，或输入完整位数校验已有校验位。" },
      { en: "Shows base digits, check digit, full value, calculation mode, and validity status.", zh: "显示基础数字、校验位、完整号码、计算模式与有效性状态。" },
      { en: "Runs as a local JavaScript calculation with no network request.", zh: "作为本地 JavaScript 计算运行，无网络请求。" },
    ],
    faq: [
      { q: { en: "What is the GS1 Mod-10 algorithm?", zh: "什么是 GS1 Mod-10 算法？" }, a: { en: "Starting from the rightmost base digit, multiply digits alternately by 3 and 1, sum the products, and take (10 − sum mod 10) mod 10 as the check digit. The calculator applies this rule for the standard you select.", zh: "从基础数字最右位开始交替乘以 3 与 1，求和后取 (10 − 和 mod 10) mod 10 作为校验位。计算器会按你选择的标准应用该规则。" } },
      { q: { en: "How many digits should I enter?", zh: "需要输入多少位数字？" }, a: { en: "GTIN-8 uses 7 base or 8 total digits, GTIN-12 uses 11 or 12, GTIN-13 uses 12 or 13, GTIN-14 uses 13 or 14, and SSCC-18 uses 17 or 18. Any other length shows an error telling you the expected counts.", zh: "GTIN-8 为 7 位基础或 8 位完整，GTIN-12 为 11 或 12 位，GTIN-13 为 12 或 13 位，GTIN-14 为 13 或 14 位，SSCC-18 为 17 或 18 位。其他长度会提示所需位数。" } },
      { q: { en: "Does it support GLN or auto-detect the length?", zh: "支持 GLN 或自动识别长度吗？" }, a: { en: "No. The standard selector lists GTIN-8, GTIN-12, GTIN-13, GTIN-14, and SSCC-18 only, and the entered length is checked against the selected standard rather than auto-detected. GLN is not included.", zh: "不支持。标准选择器只列出 GTIN-8、GTIN-12、GTIN-13、GTIN-14 与 SSCC-18，输入位数会按所选标准校验而非自动识别。本工具不包含 GLN。" } },
      { q: { en: "Can it validate an existing full identifier?", zh: "能验证已有的完整标识吗？" }, a: { en: "Yes. Enter the full length. If the last digit matches the computed check digit the status is Valid; otherwise it is Invalid and the Check digit row shows the expected value.", zh: "可以。输入完整位数后，若末位与计算的校验位一致，状态为「有效」；否则为「无效」，「校验位」一行会显示应有的值。" } },
      { q: { en: "Is my product data uploaded?", zh: "我的产品数据会被上传吗？" }, a: { en: "No. The calculation runs as a local JavaScript function in your browser; no identifier is transmitted.", zh: "不会。计算由浏览器内的本地 JavaScript 函数完成，任何标识都不会传输。" } },
    ],
  },

  "printable-barcode-labels": {
    privacyMode: "local",
    inputFormats: ["csv", "txt"],
    outputFormats: ["pdf"],
    relatedSlugs: ["barcode-generator", "gs1-check-digit-calculator", "bulk-qr-code-generator", "qr-code-scanner", "url-qr-code-generator"],
    intro: {
      en: "Printable Barcode Labels lays out a sheet of 1D barcode labels from pasted name,value rows in your browser. Choose Code 128, Code 39, EAN-13, EAN-8, or UPC-A, set A4 or Letter paper and 2 or 3 columns, and preview the label grid. Up to 60 rows are included; the Print / Save PDF button opens your browser's print dialog so you can print or save the sheet as a PDF.",
      zh: "可打印条码标签工具在浏览器内根据粘贴的 name,value 行排布一页一维条码标签。可选择 Code 128、Code 39、EAN-13、EAN-8 或 UPC-A，设置 A4 或 Letter 纸张及 2 或 3 列，并预览标签网格。最多包含 60 行；点击「打印 / 保存 PDF」会打开浏览器打印对话框，用于打印或保存为 PDF。",
    },
    howToSteps: [
      { en: "Paste rows in name,value format, one per line. A line with only a value gets a default label name; quoted CSV names are supported.", zh: "按每行一个 name,value 粘贴内容。只填一个值时使用默认标签名；支持带引号的 CSV 名称。" },
      { en: "Choose the barcode format, paper size (A4 or Letter), and column count (2 or 3).", zh: "选择条码格式、纸张尺寸（A4 或 Letter）与列数（2 或 3）。" },
      { en: "Check the ready and invalid counts and the preview grid. Rows over 60 or with invalid values are listed and excluded.", zh: "查看可打印与无效数量以及预览网格。超过 60 行或值无效的行会被列出并排除。" },
      { en: "Click Print / Save PDF. In the print dialog set scaling to 100%, disable Fit to page, and test one sheet before a larger run.", zh: "点击「打印 / 保存 PDF」。在打印对话框中把缩放设为 100%、关闭适合页面，批量打印前先试打一张。" },
    ],
    useCases: [
      { en: "Printing a small batch of product SKU labels on A4 sticker sheets.", zh: "在 A4 贴纸页上打印小批量商品 SKU 标签。" },
      { en: "Making member ID barcode labels for a gym or library.", zh: "为健身房或图书馆制作会员号条码标签。" },
      { en: "Creating asset tag labels for office equipment.", zh: "为办公设备制作资产标签。" },
    ],
    features: [
      { en: "Five formats: Code 128, Code 39, EAN-13, EAN-8, and UPC-A, rendered locally as SVG previews with bwip-js.", zh: "支持 Code 128、Code 39、EAN-13、EAN-8 与 UPC-A 五种格式，使用 bwip-js 在本地渲染为 SVG 预览。" },
      { en: "A4 or Letter paper with 2 or 3 columns, and up to 60 labels per sheet set.", zh: "支持 A4 或 Letter 纸张、2 或 3 列，每批最多 60 张标签。" },
      { en: "Pasted name,value rows with quoted CSV names, per-row validation, and a printed preview grid.", zh: "粘贴 name,value 行，支持带引号 CSV 名称、逐行校验与标签网格预览。" },
      { en: "Printing uses the browser's print dialog (Print / Save PDF), so the data stays local.", zh: "打印通过浏览器打印对话框（打印 / 保存 PDF）完成，数据留在本地。" },
    ],
    faq: [
      { q: { en: "Does it support Avery templates or custom margins?", zh: "支持 Avery 模板或自定义边距吗？" }, a: { en: "No. The page offers A4 or Letter paper and 2 or 3 columns only; each label cell uses a fixed height and padding. Use your print dialog's scale and margins settings to fit your sticker sheet.", zh: "不支持。页面只提供 A4 或 Letter 纸张与 2 或 3 列，每个标签单元格使用固定高度与内边距。请通过打印对话框的缩放与边距设置适配你的贴纸。" } },
      { q: { en: "Can I upload a CSV, TXT, or XLSX file?", zh: "能上传 CSV、TXT 或 XLSX 文件吗？" }, a: { en: "No. Rows are pasted into the text area; there is no file picker. Copy the data as name,value lines from a spreadsheet and paste it in.", zh: "不能。内容需粘贴到文本框，页面没有文件选择器。请在表格软件中把数据复制为 name,value 行后粘贴。" } },
      { q: { en: "Can I mix barcodes and QR codes or include ITF-14?", zh: "能混排条码和二维码或使用 ITF-14 吗？" }, a: { en: "No. The format selector covers Code 128, Code 39, EAN-13, EAN-8, and UPC-A for every row, with no QR codes and no ITF-14 option.", zh: "不能。格式选择器只包含 Code 128、Code 39、EAN-13、EAN-8 与 UPC-A，所有行共用同一格式，不支持二维码，也没有 ITF-14 选项。" } },
      { q: { en: "Why are my printed barcodes magnified or cut off?", zh: "为什么打印出的条码被放大或截断？" }, a: { en: "Browser print scaling can resize the page. Set scaling to 100%, turn off Fit to page, and print a single test sheet before printing the full batch.", zh: "浏览器打印缩放会改变页面尺寸。请把缩放设为 100%、关闭适合页面，并在批量打印前先试打一张。" } },
      { q: { en: "Is my label data uploaded?", zh: "我的标签数据会被上传吗？" }, a: { en: "No. Labels are rendered locally by bwip-js in your browser; the pasted rows are never sent to a server.", zh: "不会。标签由 bwip-js 在浏览器本地渲染，粘贴的行不会发送到服务器。" } },
    ],
  },
};
