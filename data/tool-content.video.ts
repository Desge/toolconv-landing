// video 工具内容 —— 11 个工具差异化正文，全部本地浏览器处理（WebCodecs/ffmpeg.wasm）
import type { ToolContent } from "./tool-content";

export const VIDEO_CONTENT: Record<string, ToolContent> = {
  // ── video-convert ──
  "video-convert": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-trim","video-compress","video-resize","video-extract-audio","gif-to-video"],
    intro: {
      en: "ToolConv's video converter re-encodes clips between MP4 (H.264/AVC), WebM (VP9/AV1), MOV, and MKV containers entirely inside your browser. It is built on ffmpeg.wasm — a WebAssembly port of FFmpeg — so the full transcode pipeline (demux, decode, scale, re-encode, remux) runs on your CPU without a single byte of source footage leaving your device. That matters when the clip is a confidential product demo, a wedding master, or internal training footage.\n\nWhere the browser exposes WebCodecs, we use it for faster hardware-accelerated decode of H.264/VP9 input before handing frames to ffmpeg.wasm for encoding; on browsers without WebCodecs the pure-WASM path still works, just more slowly. Container-only changes (MP4 to MKV without re-encoding the video stream) are detected automatically and run as a fast remux that finishes in seconds rather than the minutes a full transcode takes.",
      zh: "ToolConv 视频格式转换器在浏览器内完成 MP4（H.264/AVC）、WebM（VP9/AV1）、MOV、MKV 之间的相互转码。底层基于 ffmpeg.wasm——FFmpeg 的 WebAssembly 移植版，整个转码管线（解封装、解码、缩放、重编码、再封装）都跑在你的 CPU 上，原始素材一个字节都不会离开本机，非常适合处理未公开的产品演示、婚礼母带、内部培训视频等敏感内容。\n\n当浏览器支持 WebCodecs 时，我们会优先用它对 H.264/VP9 输入做硬件加速解码，再把帧交给 ffmpeg.wasm 编码；不支持 WebCodecs 的浏览器则走纯 WASM 路径，仍可正常工作但速度更慢。如果只是改容器（如 MP4 与 MKV 互转且不重编码视频流），工具会自动识别为快速 remux，几秒即可完成，无需等待完整转码。",
    },
    howToSteps: [
      { en: "Drag your video into the dropzone — MP4, MOV, MKV, WebM, AVI, and M4V are accepted.", zh: "把视频拖入上传区，支持 MP4、MOV、MKV、WebM、AVI、M4V。" },
      { en: "Pick the target container (MP4 for widest compatibility, WebM for web, MOV for Apple, MKV for multi-track).", zh: "选择目标容器：MP4 兼容性最好，WebM 适合网页，MOV 偏向苹果生态，MKV 用于多轨道。" },
      { en: "Optionally choose a codec preset — H.264 for compatibility, VP9/AV1 for size, or 'copy' to skip re-encoding.", zh: "可选编码预设：H.264 兼容性优先，VP9/AV1 体积优先，或选 copy 跳过重编码。" },
      { en: "Watch the progress bar; full transcodes are CPU-heavy and may take several minutes per minute of footage.", zh: "关注进度条：完整转码很吃 CPU，每分钟素材可能需要数分钟处理。" },
      { en: "Download the converted file once the encode finishes.", zh: "转码完成后下载结果文件。" },
    ],
    useCases: [
      { en: "Converting a ProRes MOV from Final Cut Pro to H.264 MP4 so Windows clients can play it.", zh: "把 Final Cut Pro 导出的 ProRes MOV 转成 H.264 MP4，方便 Windows 客户播放。" },
      { en: "Turning a large MKV download into MP4 for import into iMovie or Premiere on macOS.", zh: "把体积较大的 MKV 转为 MP4，以便导入 macOS 上的 iMovie 或 Premiere。" },
      { en: "Repackaging an MP4's H.264 stream into MKV without re-encoding to preserve quality and add subtitles later.", zh: "把 MP4 中的 H.264 流无损 remux 进 MKV，保留画质并方便后续挂载字幕。" },
      { en: "Producing a WebM/VP9 export for a landing-page hero that needs to stay under 5MB.", zh: "为落地页首屏导出 WebM/VP9，且需控制在 5MB 以内。" },
    ],
    features: [
      { en: "ffmpeg.wasm engine — the same codecs desktop FFmpeg uses, ported to WebAssembly.", zh: "采用 ffmpeg.wasm 引擎，桌面版 FFmpeg 使用的编码器已移植到 WebAssembly。" },
      { en: "Automatic remux detection: container-only changes finish in seconds with zero quality loss.", zh: "自动识别 remux 场景：仅改容器时几秒完成且零画质损失。" },
      { en: "WebCodecs fast path for decode when the browser supports it.", zh: "浏览器支持时优先走 WebCodecs 快速解码路径。" },
      { en: "100% local — no upload, works for confidential and NDA-protected footage.", zh: "全本地处理，无上传，适合保密或受 NDA 保护的素材。" },
    ],
    faq: [
      { q: { en: "Is my video uploaded to a server during conversion?", zh: "转换时视频会上传到服务器吗？" }, a: { en: "No. Transcoding runs entirely in your browser through ffmpeg.wasm; the source file is read by FileReader and never sent over the network.", zh: "不会。转码完全通过浏览器内的 ffmpeg.wasm 完成，源文件由 FileReader 读取，全程不会通过网络发送。" } },
      { q: { en: "Why is browser conversion so slow compared to a desktop app?", zh: "为什么浏览器转码比桌面软件慢那么多？" }, a: { en: "ffmpeg.wasm runs on a single thread inside the browser's sandbox without access to hardware encoders like NVENC or VideoToolbox. Expect roughly 2–5× realtime for H.264 output on a modern laptop; for longer clips a native tool will be faster.", zh: "ffmpeg.wasm 在浏览器沙箱中单线程运行，无法调用 NVENC、VideoToolbox 等硬件编码器。在现代笔记本上 H.264 输出大约是 2–5 倍实时时长；素材较长时原生工具会更快。" } },
      { q: { en: "What's the difference between 'convert' and 'remux'?", zh: "convert 和 remux 有什么区别？" }, a: { en: "Remux only repackages the existing compressed video/audio stream into a new container without re-encoding — it's fast and lossless. Convert (transcode) decodes and re-encodes the frames, which is slower and re-compresses but is required when changing codecs.", zh: "remux 只是把已有的压缩视频/音频流换一个容器封装，不重编码，速度快且无损；convert（转码）会解码再重新编码，更慢且会再次压缩，但更换编码格式时必须走转码。" } },
      { q: { en: "Can I convert to AV1 for the smallest file size?", zh: "能转成 AV1 以获得最小体积吗？" }, a: { en: "Yes — output to WebM with AV1 is supported. AV1 compresses better than H.264 but encodes much more slowly in WASM, so reserve it for short clips where size matters most.", zh: "可以，支持导出为 WebM/AV1。AV1 压缩率优于 H.264，但在 WASM 中编码更慢，建议只在短片段且对体积要求极高时使用。" } },
      { q: { en: "Does conversion preserve audio and subtitle tracks?", zh: "转换会保留音频和字幕轨道吗？" }, a: { en: "Audio is preserved by default when the target container supports the codec. Soft subtitle tracks (SRT/ASS) are kept when remuxing to MKV but may be dropped on MP4 — hard-subtitle them first if you need them in MP4.", zh: "目标容器支持相应编码时，音频默认保留。remux 进 MKV 时会保留软字幕（SRT/ASS），但导出 MP4 时可能丢失，若需在 MP4 中保留请先压成硬字幕。" } },
      { q: { en: "What's the maximum file size?", zh: "最大支持多大文件？" }, a: { en: "Up to about 500MB, limited by browser memory. Large transcodes also need RAM roughly 3–4× the file size, so on a low-RAM laptop stick to shorter clips.", zh: "约 500MB，受浏览器内存限制。大文件转码通常需要文件体积 3–4 倍的内存，低内存笔记本建议处理较短片段。" } },
    ],
  },

  // ── video-extract-audio ──
  "video-extract-audio": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp3","aac","wav","ogg","flac"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert","audio-trim","audio-volume","video-trim","audio-compress"],
    intro: {
      en: "ToolConv's audio extractor pulls the sound track out of a video file and saves it as MP3, AAC, WAV, Ogg/Vorbis, or FLAC — all inside your browser via ffmpeg.wasm. It demuxes the container, decodes the audio stream, and re-encodes it to your chosen format, so you can grab a podcast quote from a webinar recording, isolate a music bed from a promo, or recover the lecture audio from a screen recording without installing anything.\n\nFor lossless intermediate work we use WAV/FLAC output (PCM or FLAC, no generation loss); for shareable clips MP3 at 192 kbps is a sane default. When the source already contains AAC audio and you only need AAC out, the tool can run a fast remux that skips decode/encode entirely, finishing a 10-minute video in a couple of seconds.",
      zh: "ToolConv 音频提取器把视频中的声音轨道抽取出来，保存为 MP3、AAC、WAV、Ogg/Vorbis 或 FLAC——全部在浏览器内通过 ffmpeg.wasm 完成。它会先解封装容器，解码音频流，再按你选择的格式重编码，可用于从网络研讨会录像中提取金句、从宣传片里分离配乐，或从屏幕录制中恢复讲座音频，无需安装任何软件。\n\n需要无损中间素材时输出 WAV/FLAC（PCM 或 FLAC，无代际损失）；需要可直接分享的片段时，默认 192 kbps MP3 是稳妥之选。若源文件本身就是 AAC 音频且只需导出 AAC，工具会走快速 remux，跳过解码与编码，10 分钟视频两三秒即可完成。",
    },
    howToSteps: [
      { en: "Drop in a video file (MP4, MOV, MKV, WebM, AVI, or M4V).", zh: "拖入视频文件（MP4、MOV、MKV、WebM、AVI、M4V）。" },
      { en: "Choose an audio format — MP3 for sharing, WAV/FLAC for lossless, AAC for Apple ecosystem, Ogg for web.", zh: "选择音频格式：MP3 便于分享，WAV/FLAC 无损，AAC 适配苹果生态，Ogg 适合网页。" },
      { en: "Optionally pick a start/end time to extract only a segment instead of the whole track.", zh: "可选设置起止时间，仅提取片段而非整条音轨。" },
      { en: "Set bitrate for lossy formats (128–192 kbps is fine for speech, 256+ for music).", zh: "为有损格式设置码率：语音 128–192 kbps 即可，音乐建议 256 以上。" },
      { en: "Click extract and download the audio file when ready.", zh: "点击提取，完成后下载音频文件。" },
    ],
    useCases: [
      { en: "Pulling a keynote speaker's quote out of a 2-hour conference recording for a podcast clip.", zh: "从两小时会议录像中抽取某位主讲人的金句，做成播客片段。" },
      { en: "Isolating background music from a product promo to reuse under a voiceover edit.", zh: "从产品宣传片中分离背景音乐，用于配音剪辑的底乐。" },
      { en: "Recovering lecture audio from a Zoom screen recording so students can listen on the go.", zh: "从 Zoom 屏幕录像中恢复讲座音频，方便学生通勤时收听。" },
      { en: "Exporting a WAV stem from a music video for a remix or karaoke track.", zh: "从 MV 中导出 WAV 干声，用于混音或卡拉 OK 制作。" },
    ],
    features: [
      { en: "Five output formats covering lossy sharing (MP3/AAC/Ogg) and lossless archival (WAV/FLAC).", zh: "五种输出格式，覆盖有损分享（MP3/AAC/Ogg）与无损归档（WAV/FLAC）。" },
      { en: "Fast remux path when source and target audio codecs match (AAC to AAC).", zh: "源与目标编码一致时（AAC 到 AAC）走快速 remux。" },
      { en: "Optional segment trimming — extract just the seconds you need.", zh: "可选片段裁剪，只提取需要的秒数。" },
      { en: "No upload, no watermark — your recordings stay private.", zh: "无上传、无水印，录像内容保持私密。" },
    ],
    faq: [
      { q: { en: "Is the video uploaded to extract its audio?", zh: "提取音频时视频会上传吗？" }, a: { en: "No. Demuxing and audio re-encoding happen locally via ffmpeg.wasm; the video file never leaves your browser.", zh: "不会。解封装与音频重编码都在本地由 ffmpeg.wasm 完成，视频文件不会离开浏览器。" } },
      { q: { en: "Which format should I choose?", zh: "该选哪种格式？" }, a: { en: "MP3 at 192 kbps for maximum compatibility (older cars, MP3 players). AAC for Apple devices and YouTube. WAV or FLAC if you'll edit further and want zero loss. Ogg for embedding in web pages.", zh: "追求最大兼容性（老款车机、MP3 播放器）选 192 kbps MP3；苹果设备与 YouTube 选 AAC；后续要再剪辑且零损失选 WAV 或 FLAC；网页内嵌选 Ogg。" } },
      { q: { en: "Will extracting audio reduce its quality?", zh: "提取音频会降低音质吗？" }, a: { en: "Only if you re-encode to a lossy format at a lower bitrate than the source. Choosing WAV/FLAC, or remuxing AAC to AAC, preserves the original audio exactly.", zh: "只有重编码为更低码率的有损格式时才会损失。选择 WAV/FLAC，或对 AAC 到 AAC 走 remux，可完整保留原始音频。" } },
      { q: { en: "Can I extract audio from only part of the video?", zh: "能只提取视频中的一部分音频吗？" }, a: { en: "Yes. Set a start and end timestamp before extracting; the tool decodes only that range, which is also much faster than processing the whole file.", zh: "可以。提取前设置起止时间，工具只解码该区间，速度也比处理整段快得多。" } },
      { q: { en: "Why is the MP3 file larger than the original AAC audio?", zh: "为什么导出的 MP3 比原始 AAC 还大？" }, a: { en: "If you pick a high MP3 bitrate (320 kbps) while the source AAC was 128 kbps, re-encoding cannot add real quality but does inflate the file. Match the bitrate to the source to avoid pointless bloat.", zh: "若源 AAC 是 128 kbps 而你选了 320 kbps 的 MP3，重编码不会提升真实音质却会让文件变大。码率尽量与源对齐，避免无谓膨胀。" } },
      { q: { en: "Does it work on DRM-protected videos?", zh: "支持受 DRM 保护的视频吗？" }, a: { en: "No. Encrypted streams from streaming services cannot be demuxed by ffmpeg.wasm in the browser. The tool only works on files you legitimately own and can play locally.", zh: "不支持。流媒体的加密流无法由浏览器内的 ffmpeg.wasm 解封装，本工具仅适用于你合法拥有且本地可播放的文件。" } },
    ],
  },

  // ── video-trim ──
  "video-trim": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert","video-extract-audio","video-speed","video-resize","audio-trim"],
    intro: {
      en: "ToolConv's video trimmer cuts a clip down to the segment you actually want — set an in-point, an out-point, and export. When the cut lands on keyframes and the output codec matches the source, it runs a stream-copy trim that finishes in seconds with zero re-encoding and zero quality loss. When you need frame-precise cuts that don't align to keyframes, it falls back to a full re-encode so you can trim to an exact frame.\n\nA waveform thumbnail and a scrubbing preview help you find the right in/out points fast. Because trimming runs locally through ffmpeg.wasm, long 4K master files stay on your machine — useful for uncut interview footage or raw game captures you'd rather not upload anywhere.",
      zh: "ToolConv 视频裁剪器把素材剪成你真正需要的片段——设置入点、出点，导出即可。当切口正好落在关键帧上、且输出编码与源一致时，工具会走 stream-copy 快速裁剪，几秒完成、零重编码、零画质损失；当需要帧精确但切口不在关键帧上时，则回退为完整重编码，确保剪到精确的某一帧。\n\n波形缩略图与拖拽预览帮你快速定位入出点。由于裁剪通过 ffmpeg.wasm 在本地完成，4K 长母带始终留在你的机器上，对未剪辑的采访素材或游戏原始录制这类不便上传的内容尤其合适。",
    },
    howToSteps: [
      { en: "Load the video you want to trim.", zh: "载入需要裁剪的视频。" },
      { en: "Drag the start and end handles on the timeline, or type exact timestamps (HH:MM:SS.mmm).", zh: "在时间轴上拖拽起止手柄，或直接输入精确时间戳（HH:MM:SS.mmm）。" },
      { en: "Use the preview to scrub frame-by-frame and fine-tune the cut points.", zh: "用预览逐帧拖动，精细调整切口。" },
      { en: "Choose 'lossless copy' (fast) or 're-encode' (frame-precise) as the trim mode.", zh: "选择裁剪模式：无损复制（快）或重编码（帧精确）。" },
      { en: "Export the trimmed segment and download it.", zh: "导出片段并下载。" },
    ],
    useCases: [
      { en: "Cutting a 90-second highlight out of a 40-minute game recording for a social clip.", zh: "从 40 分钟游戏录像中剪出 90 秒高光做成社交短片。" },
      { en: "Trimming dead air from the start and end of a webinar before publishing.", zh: "剪掉网络研讨会开头和结尾的空白再发布。" },
      { en: "Extracting just the demo segment from a 1-hour keynote for a recap reel.", zh: "从 1 小时发布会中只剪出产品演示片段，做成集锦。" },
      { en: "Splitting a long interview into chapter-sized clips for a YouTube series.", zh: "把长采访切成章节长度的小片段，做成系列视频。" },
    ],
    features: [
      { en: "Lossless stream-copy trim when cuts land on keyframes — seconds, not minutes.", zh: "切口落在关键帧时走无损流复制裁剪，几秒而非几分钟。" },
      { en: "Frame-precise re-encode mode for cuts that must land between keyframes.", zh: "切口需落在关键帧之间时提供帧精确重编码模式。" },
      { en: "Waveform + scrubber preview to find cut points by sight and sound.", zh: "波形与拖拽预览，从画面与声音两方面定位切口。" },
      { en: "Timestamp input with millisecond precision.", zh: "支持毫秒级时间戳输入。" },
    ],
    faq: [
      { q: { en: "Is trimming lossless?", zh: "裁剪是无损的吗？" }, a: { en: "It can be. If your in/out points land on keyframes and you keep the same codec, the tool does a stream copy with zero quality loss. If the cut falls between keyframes, a re-encode is required to be frame-precise, which re-compresses that segment.", zh: "可以无损。若入出点落在关键帧上且编码不变，工具走流复制，零画质损失；若切口在关键帧之间，要帧精确就必须重编码该片段，会再次压缩。" } },
      { q: { en: "Why does my trimmed video sometimes start on a black frame?", zh: "为什么裁剪后视频有时开头是黑帧？" }, a: { en: "That happens in re-encode mode when the cut is between keyframes — the decoder must rebuild frames up to the next keyframe. Use lossless mode and snap your cut to the nearest keyframe, or accept the brief reconstruction in re-encode mode.", zh: "这通常出现在重编码模式且切口位于关键帧之间时——解码器需要重建到下一个关键帧的帧。可改用无损模式并把切口对齐到最近关键帧，或在重编码模式下接受短暂重建。" } },
      { q: { en: "Is my video uploaded to trim it?", zh: "裁剪时视频会上传吗？" }, a: { en: "No. Trimming runs locally through ffmpeg.wasm; even large 4K source files stay on your device.", zh: "不会。裁剪通过本地 ffmpeg.wasm 完成，即便是 4K 大源文件也始终留在你的设备上。" } },
      { q: { en: "Can I trim multiple segments out at once?", zh: "能一次剪出多段吗？" }, a: { en: "Currently each pass exports one segment. For a multi-clip cut, run the trimmer multiple times on the same source — because lossless mode is fast, this is usually quicker than a single re-encode pass.", zh: "目前每次导出一段。需要多段时可在同一源文件上多次裁剪——无损模式很快，通常比一次完整重编码还快。" } },
      { q: { en: "Does trimming remove the audio track?", zh: "裁剪会去掉音频吗？" }, a: { en: "No. Audio is cut at the same in/out points as video and stays in sync. If you only want the video without sound, mute it first with video-mute, then trim.", zh: "不会。音频会按相同入出点同步裁剪并保持同步。若只要画面不要声音，可先用 video-mute 静音再裁剪。" } },
      { q: { en: "How precise can the cut be?", zh: "切口能精确到什么程度？" }, a: { en: "Down to a single frame — typically 1/30s or 1/60s depending on the source frame rate. In re-encode mode you can trim to an exact frame; in lossless copy mode the cut snaps to the nearest keyframe.", zh: "可精确到单帧，通常为 1/30 秒或 1/60 秒（取决于源帧率）。重编码模式可剪到精确单帧；无损复制模式则对齐到最近关键帧。" } },
    ],
  },

  // ── video-resize ──
  "video-resize": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert","video-compress","video-trim","video-rotate","video-to-gif"],
    intro: {
      en: "ToolConv's video resizer changes a clip's resolution and/or aspect ratio — downscale a 4K recording to 1080p for faster upload, fit a horizontal video into a 9:16 vertical frame for Stories/Reels/TikTok, or letterbox a 21:9 cinematic clip into 16:9. All scaling is done by ffmpeg.wasm in your browser using bicubic resampling, with optional blur-fill or solid-color padding to fill the new frame.\n\nCommon presets cover 1080p, 720p, 480p, and the social aspect ratios 1:1, 4:5, 9:16, and 16:9. For vertical reframe jobs you can blur the original frame as a background fill — a look popularized by news and sports clips on social feeds. Because the full decode/encode pipeline runs locally, your raw footage never leaves the device.",
      zh: "ToolConv 视频尺寸工具修改视频的分辨率和/或宽高比——把 4K 录制降到 1080p 加快上传、把横版视频塞进 9:16 竖版画框用于 Stories/Reels/TikTok、或把 21:9 电影宽银幕 letterbox 成 16:9。所有缩放均由浏览器内的 ffmpeg.wasm 用双三次重采样完成，并可选模糊填充或纯色填充来补满新画框。\n\n内置常见预设：1080p、720p、480p，以及社交宽高比 1:1、4:5、9:16、16:9。竖版重构时可把原画面模糊后作为背景填充——新闻与体育社交短片常用的效果。由于完整的解码/编码管线都在本地运行，原始素材不会离开设备。",
    },
    howToSteps: [
      { en: "Upload the video you want to resize.", zh: "上传需要调整尺寸的视频。" },
      { en: "Pick a resolution preset (1080p/720p/480p) or enter a custom width/height.", zh: "选择分辨率预设（1080p/720p/480p）或自定义宽高。" },
      { en: "Choose an aspect-ratio mode: scale-only, fit (letterbox), fill (crop), or blur-background.", zh: "选择宽高比模式：仅缩放、fit（留白）、fill（裁切）或模糊背景。" },
      { en: "Optionally cap the output bitrate to control file size.", zh: "可选限制输出码率以控制文件体积。" },
      { en: "Export the resized video and download.", zh: "导出并下载调整后的视频。" },
    ],
    useCases: [
      { en: "Downscaling a 4K phone recording to 1080p so it uploads to social media in seconds, not minutes.", zh: "把手机 4K 录制降到 1080p，几秒而非几分钟上传到社交平台。" },
      { en: "Reframing a 16:9 YouTube video into 9:16 for Reels/TikTok with a blurred background fill.", zh: "把 16:9 YouTube 视频重构为 9:16 用于 Reels/TikTok，背景模糊填充。" },
      { en: "Squaring a 16:9 product demo into 1:1 for an Instagram feed post.", zh: "把 16:9 产品演示切成 1:1 用于 Instagram 信息流。" },
      { en: "Shrinking a 1440p screen recording to 720p before attaching to a bug report.", zh: "把 1440p 屏幕录制降到 720p 再附到 bug 报告里。" },
    ],
    features: [
      { en: "Bicubic resampling for sharp downscaling without aliasing.", zh: "双三次重采样，缩小后依然锐利无锯齿。" },
      { en: "Blur-background fill — the social-feed vertical look without leaving the browser.", zh: "模糊背景填充，浏览器内即可做出社交竖版效果。" },
      { en: "Aspect-ratio presets for 1:1, 4:5, 9:16, 16:9, plus custom dimensions.", zh: "内置 1:1、4:5、9:16、16:9 宽高比预设，并支持自定义尺寸。" },
      { en: "Bitrate cap to bound the output size.", zh: "可设码率上限，控制输出体积。" },
    ],
    faq: [
      { q: { en: "Is resizing lossy?", zh: "调整尺寸会损失画质吗？" }, a: { en: "Downscaling discards pixels and is technically lossy, but visually it usually looks fine. Any re-encode is also lossy. To minimize loss, keep the same codec as the source and use a high bitrate.", zh: "缩小会丢弃像素，技术上是有损的，但观感通常没问题。任何重编码也会有损。要尽量减少损失，请保持与源相同的编码并使用较高码率。" } },
      { q: { en: "Does resizing make the file smaller?", zh: "调整尺寸能让文件变小吗？" }, a: { en: "Usually yes — fewer pixels means fewer bits to encode. Halving the resolution (1080p to 540p) typically cuts file size by 60–75%, depending on the bitrate cap you set.", zh: "通常可以，像素减少意味着所需比特更少。分辨率减半（1080p 到 540p）通常能减少 60–75% 的体积，具体取决于你设的码率上限。" } },
      { q: { en: "What's 'blur background' for vertical videos?", zh: "竖版视频的 blur background 是什么？" }, a: { en: "It scales your horizontal video to fill the vertical frame's height, then fills the empty top/bottom bands with a blurred, darkened copy of the frame itself — the look news and sports accounts use on social feeds.", zh: "把横版视频缩放到竖版画框的高度，上下空白用该画面自身的模糊、压暗副本填充——新闻与体育账号在社交信息流常用的效果。" } },
      { q: { en: "Is my video uploaded for resizing?", zh: "调整尺寸时视频会上传吗？" }, a: { en: "No. Resizing runs entirely in your browser via ffmpeg.wasm; the source stays local.", zh: "不会。调整尺寸完全由浏览器内的 ffmpeg.wasm 完成，源文件始终留在本地。" } },
      { q: { en: "Can I upscale a 480p video to 1080p?", zh: "能把 480p 放大到 1080p 吗？" }, a: { en: "You can, but upscaling only interpolates existing pixels — it cannot add real detail. For best results start from the highest-resolution source you have.", zh: "可以，但放大只是对已有像素插值，无法增加真实细节。最好从你能拿到的最高分辨率源开始。" } },
      { q: { en: "Will resizing keep the audio in sync?", zh: "调整尺寸后音频还会同步吗？" }, a: { en: "Yes. Resizing only affects the video track; audio is passed through untouched and remains in sync.", zh: "会。调整尺寸只影响视频轨道，音频原样透传，保持同步。" } },
    ],
  },

  // ── video-rotate ──
  "video-rotate": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert","video-resize","video-trim","image-rotate","video-mute"],
    intro: {
      en: "ToolConv's video rotator turns a clip 90 degrees left, 90 degrees right, or 180 degrees, and can also mirror (flip) it horizontally or vertically. For 90/270-degree rotations where the codec supports it, the tool writes a rotation metadata flag instead of re-encoding every frame — a near-instant operation that preserves the original quality. When metadata rotation isn't supported by the target container, or for mirroring, it falls back to a full re-encode.\n\nThis is the fix for the phone-video-sideways problem: footage shot in portrait often plays rotated on desktop players because the orientation flag is missing or ignored. Rotating here bakes the correct orientation into the pixels so the clip plays upright everywhere. Everything runs locally through ffmpeg.wasm — no upload.",
      zh: "ToolConv 视频旋转器可把视频左转 90 度、右转 90 度或转 180 度，也可水平或垂直镜像翻转。对于 90/270 度旋转，若编码支持，工具会写入旋转元数据标志而非逐帧重编码——近乎瞬时完成且保留原始画质。当目标容器不支持元数据旋转，或需要镜像时，则回退为完整重编码。\n\n这是修复“手机视频横着播放”问题的利器：竖拍的素材在桌面播放器常因方向标志缺失或被忽略而横放。这里旋转会把正确方向烧进像素，让视频在任何设备上都正立播放。全程通过 ffmpeg.wasm 本地完成，不上传。",
    },
    howToSteps: [
      { en: "Load the video you want to rotate or flip.", zh: "载入需要旋转或翻转的视频。" },
      { en: "Pick a rotation: 90 left, 90 right, 180, mirror horizontal, or mirror vertical.", zh: "选择旋转方式：左转 90 度、右转 90 度、180 度、水平镜像或垂直镜像。" },
      { en: "Preview the result to confirm orientation.", zh: "预览确认方向是否正确。" },
      { en: "Choose 'metadata' (fast, lossless) or 're-encode' if your target container needs baked-in pixels.", zh: "选择 metadata（快速无损）或 re-encode（当目标容器需要方向写入像素时）。" },
      { en: "Export and download the rotated video.", zh: "导出并下载旋转后的视频。" },
    ],
    useCases: [
      { en: "Fixing a phone video that plays sideways on desktop players.", zh: "修复在桌面播放器上横放的手机视频。" },
      { en: "Rotating a vertical Reels clip 90 degrees to fit a horizontal video edit.", zh: "把竖版 Reels 片段旋转 90 度，塞进横版剪辑。" },
      { en: "Mirroring a demo recording so on-screen text reads correctly in a tutorial.", zh: "镜像演示录像，让教程中的屏幕文字方向正确。" },
      { en: "Flipping 180 degrees a video shot upside-down by a misconfigured camera.", zh: "把因相机设置错误倒录的视频翻转 180 度。" },
    ],
    features: [
      { en: "Metadata rotation for 90/270 degrees — instant and lossless when supported.", zh: "90/270 度走元数据旋转，支持时瞬时且无损。" },
      { en: "Five transforms: rotate left/right/180, mirror H, mirror V.", zh: "五种变换：左转、右转、180 度、水平镜像、垂直镜像。" },
      { en: "Live preview of the rotated frame before export.", zh: "导出前实时预览旋转后画面。" },
      { en: "Local-only processing — no upload of personal footage.", zh: "纯本地处理，个人素材不上传。" },
    ],
    faq: [
      { q: { en: "Is rotating lossless?", zh: "旋转是无损的吗？" }, a: { en: "For 90/270-degree rotations, yes — when the target container supports a rotation flag, we write metadata instead of re-encoding, so quality is fully preserved. Mirroring and 180-degree typically require a re-encode, which re-compresses.", zh: "90/270 度旋转可以无损——目标容器支持旋转标志时，我们写元数据而非重编码，画质完整保留。镜像与 180 度通常需要重编码，会再次压缩。" } },
      { q: { en: "Why does my rotated video still look sideways on some players?", zh: "为什么旋转后有些播放器还是横着？" }, a: { en: "Some older or non-standard players ignore the rotation metadata flag. If that happens, re-export in 're-encode' mode to bake the rotation into the pixels so every player shows it upright.", zh: "部分老旧或非标准播放器会忽略旋转元数据标志。遇到这种情况，请用 re-encode 模式重新导出，把旋转写入像素，所有播放器都会正立显示。" } },
      { q: { en: "Is my video uploaded to rotate it?", zh: "旋转时视频会上传吗？" }, a: { en: "No. Rotation runs locally through ffmpeg.wasm; the file never leaves your browser.", zh: "不会。旋转通过本地 ffmpeg.wasm 完成，文件不会离开浏览器。" } },
      { q: { en: "Can I rotate and mirror at the same time?", zh: "能同时旋转和镜像吗？" }, a: { en: "Yes. Apply a mirror first, then a rotation (or vice versa); the tool composes both transforms in one pass during re-encode.", zh: "可以。先应用镜像再旋转（或反之），工具会在一次重编码中组合两种变换。" } },
      { q: { en: "Does rotation change the resolution?", zh: "旋转会改变分辨率吗？" }, a: { en: "For 90/270 degrees the width and height swap (a 1920x1080 video becomes 1080x1920). 180-degree and mirroring keep the same dimensions.", zh: "90/270 度时宽高互换（1920x1080 变为 1080x1920）；180 度与镜像保持原尺寸不变。" } },
      { q: { en: "Will rotating fix a video shot with the phone held vertically?", zh: "旋转能修复竖拍手机视频吗？" }, a: { en: "It depends on the goal. If the video plays sideways and you want it upright, yes. If it already plays upright as vertical video and you want it horizontal, rotate 90 degrees — but cropping to 16:9 in video-resize is usually a better reframe.", zh: "看目标。若视频横放且你想让它正立，可以。若它已正立为竖版而你想变横版，可旋转 90 度，但通常用 video-resize 裁成 16:9 是更好的重构方式。" } },
    ],
  },

  // ── video-speed ──
  "video-speed": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-trim","video-convert","video-reverse","video-resize","audio-speed"],
    intro: {
      en: "ToolConv's video speed tool changes playback speed from 0.25x to 4x — slow-motion for sports analysis, 2x for long lectures, hyperlapse for travel footage. ffmpeg.wasm handles the re-timing in your browser, and audio pitch is automatically corrected so a 2x clip doesn't sound like chipmunks (or, if you prefer the raw effect, you can disable pitch correction).\n\nFor slow-motion below the original frame rate, the tool duplicates frames to fill the timeline smoothly; for speed-up, it drops frames intelligently to keep the file size reasonable. A live preview shows the new timing before you commit, and everything runs locally so your recordings stay private.",
      zh: "ToolConv 视频变速工具可在 0.25x 到 4x 之间调整播放速度——慢动作用于运动分析，2x 用于长讲座，延时效果用于旅行素材。ffmpeg.wasm 在浏览器内完成重定时，音频音高会自动校正，2x 不会变成花栗鼠音（若你想要原效果也可关闭校正）。\n\n低于原帧率的慢动作会通过复制帧来平滑填充时间线；加速则会智能丢帧以控制文件体积。预览可实时查看新时长，全程本地运行，录像保持私密。",
    },
    howToSteps: [
      { en: "Upload the video you want to speed up or slow down.", zh: "上传需要变速的视频。" },
      { en: "Set a speed multiplier (0.25x slow-mo to 4x fast).", zh: "设置速度倍率（0.25x 慢动作到 4x 加速）。" },
      { en: "Toggle 'preserve audio pitch' on for natural-sounding speech, off for the chipmunk effect.", zh: "开启 preserve audio pitch 让语音自然，关闭则得到花栗鼠效果。" },
      { en: "Preview the re-timed result.", zh: "预览重定时后的效果。" },
      { en: "Export and download the speed-adjusted video.", zh: "导出并下载变速后的视频。" },
    ],
    useCases: [
      { en: "Slowing a golf swing to 0.25x for coaching analysis.", zh: "把高尔夫挥杆放慢到 0.25x 用于教学分析。" },
      { en: "Speeding a 90-minute lecture to 1.5x for quicker review.", zh: "把 90 分钟讲座加速到 1.5x 以便快速复习。" },
      { en: "Making a hyperlapse from a 10-minute walking shot at 8x (use multiple passes for above 4x).", zh: "把 10 分钟步行素材做成 8x 延时（超过 4x 需多次处理）。" },
      { en: "Creating a slow-mo product reveal for a social ad.", zh: "为社交广告制作慢动作产品揭晓。" },
    ],
    features: [
      { en: "Speed range 0.25x to 4x in 0.05 increments.", zh: "速度范围 0.25x 到 4x，0.05 步进。" },
      { en: "Automatic audio pitch correction (toggleable).", zh: "自动音频音高校正（可关闭）。" },
      { en: "Smart frame duplication for slow-mo and frame dropping for speed-up.", zh: "慢动作智能补帧，加速智能丢帧。" },
      { en: "Live preview of the new duration.", zh: "实时预览新时长。" },
    ],
    faq: [
      { q: { en: "Why does the audio sound high-pitched at 2x speed?", zh: "为什么 2x 时声音变尖？" }, a: { en: "By default the tool applies pitch correction so speech stays natural. If you hear a high-pitched 'chipmunk' effect, the 'preserve pitch' toggle is off — turn it back on to keep voices normal.", zh: "默认工具会做音高校正，语音保持自然。若听到尖细的花栗鼠音，说明 preserve pitch 被关闭了，重新开启即可让声音正常。" } },
      { q: { en: "Can I speed up more than 4x?", zh: "能加速到 4x 以上吗？" }, a: { en: "Not in a single pass. For an 8x hyperlapse, run the tool twice at 2x each — the first pass produces a 2x clip, the second pass speeds that to 4x, and so on. Above 4x in one pass tends to drop too many frames and look choppy.", zh: "单次不行。要做 8x 延时，可两次各 2x 处理：第一次得 2x 片段，第二次再加速到 4x，以此类推。单次超过 4x 会丢太多帧导致卡顿。" } },
      { q: { en: "Is my video uploaded to change its speed?", zh: "变速时视频会上传吗？" }, a: { en: "No. Re-timing runs locally via ffmpeg.wasm; the source file stays on your device.", zh: "不会。重定时通过本地 ffmpeg.wasm 完成，源文件留在你的设备上。" } },
      { q: { en: "Does slow-motion look smooth?", zh: "慢动作会流畅吗？" }, a: { en: "Below the source frame rate, frames are duplicated to fill the timeline, so 0.25x on 30fps source becomes 7.5fps effectively — smooth enough for analysis but not true optical slow-mo. For buttery slow-mo, shoot at a higher frame rate (60/120fps) on the camera.", zh: "低于源帧率时会复制帧填充时间线，30fps 源做 0.25x 实际为 7.5fps——分析够用但非真正的光学慢动作。要丝滑慢动作，请在相机端用更高帧率（60/120fps）拍摄。" } },
      { q: { en: "Does speed change affect the file size?", zh: "变速会影响文件体积吗？" }, a: { en: "Speeding up reduces duration and usually shrinks the file. Slowing down extends duration and may grow the file unless you lower the bitrate, since duplicated frames still need to be encoded.", zh: "加速会缩短时长，通常减小体积；放慢会延长时长，可能增大体积，除非降低码率，因为复制的帧仍需编码。" } },
      { q: { en: "Can I change speed for only part of the video?", zh: "能只对视频一部分变速吗？" }, a: { en: "Not in one pass. Trim the segment with video-trim first, change its speed here, then re-merge the clips in a video editor if you need the full timeline back.", zh: "单次不行。先用 video-trim 剪出片段，在此变速，再在视频编辑器中合并回完整时间线。" } },
    ],
  },

  // ── video-reverse ──
  "video-reverse": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-speed","video-trim","video-convert","video-rotate","video-mute"],
    intro: {
      en: "ToolConv's video reverser plays a clip backwards — the classic rewind effect for comedy beats, sports replays, or abstract B-roll. ffmpeg.wasm decodes every frame into memory, reverses their order, and re-encodes them in your browser; the audio track is also reversed by default, though you can keep it forward or mute it entirely.\n\nReversing requires decoding the entire clip to individual frames, so it is memory-hungry: a 1-minute 1080p clip needs roughly 300–500MB of RAM. For longer sources, trim first with video-trim so you only reverse the segment you need. The result is a self-contained file with the same codec and resolution as the source.",
      zh: "ToolConv 视频倒放器让视频倒着播放——用于喜剧节拍、体育回放或抽象空镜的经典倒放效果。ffmpeg.wasm 会把每一帧解码进内存，反转顺序，再在浏览器内重新编码；音频默认也倒放，但你也可选择保持正向或整体静音。\n\n倒放需要把整段素材解码成独立帧，因此很吃内存：1 分钟 1080p 片段大约需要 300–500MB 内存。较长素材建议先用 video-trim 剪出需要的片段再倒放。输出为自包含文件，编码与分辨率与源一致。",
    },
    howToSteps: [
      { en: "Upload the video you want to reverse.", zh: "上传需要倒放的视频。" },
      { en: "Choose the audio mode: reverse with video, keep forward, or mute.", zh: "选择音频模式：与视频一起倒放、保持正向或静音。" },
      { en: "Preview the reversed result.", zh: "预览倒放效果。" },
      { en: "Export and download the reversed video.", zh: "导出并下载倒放后的视频。" },
    ],
    useCases: [
      { en: "Creating a rewind effect for a comedy punchline in a short film.", zh: "为短片中的喜剧笑点制作倒放效果。" },
      { en: "Reversing a skateboard trick attempt for an Instagram clip.", zh: "把滑板动作倒放做成 Instagram 短片。" },
      { en: "Making abstract B-roll by reversing flowing water or smoke footage.", zh: "倒放流水或烟雾素材，制作抽象空镜。" },
      { en: "Analyzing a sports motion frame-by-frame in reverse for coaching.", zh: "倒放逐帧分析体育动作，用于教学。" },
    ],
    features: [
      { en: "Full frame-order reversal via ffmpeg.wasm.", zh: "通过 ffmpeg.wasm 完整反转帧顺序。" },
      { en: "Three audio modes: reverse, keep forward, or mute.", zh: "三种音频模式：倒放、保持正向、静音。" },
      { en: "Keeps source codec and resolution for minimal quality loss.", zh: "保留源编码与分辨率，尽量减少画质损失。" },
      { en: "Local processing — your footage never leaves the browser.", zh: "本地处理，素材不离开浏览器。" },
    ],
    faq: [
      { q: { en: "Why does reversing need so much memory?", zh: "为什么倒放需要这么多内存？" }, a: { en: "Every frame must be decoded into memory before the order can be flipped and re-encoded. A 1-minute 1080p clip at 30fps is about 1,800 frames, each a few hundred KB — roughly 300–500MB of RAM. Trim long sources first to keep memory in check.", zh: "每帧都必须先解码进内存，才能翻转顺序再重编码。1 分钟 1080p、30fps 约 1800 帧，每帧几百 KB，约需 300–500MB 内存。长素材先裁剪可有效控制内存。" } },
      { q: { en: "Is the audio reversed too?", zh: "音频也会倒放吗？" }, a: { en: "By default yes. If you'd rather keep the original audio direction (e.g., speech that should still be understandable), choose 'keep forward'. To focus only on the visual reverse, choose 'mute'.", zh: "默认会。若想保留原音频方向（如需听清的语音），选 keep forward；若只想保留画面倒放，选 mute。" } },
      { q: { en: "Is my video uploaded to reverse it?", zh: "倒放时视频会上传吗？" }, a: { en: "No. Frame reversal runs entirely in your browser via ffmpeg.wasm; the source file is never sent over the network.", zh: "不会。帧倒放完全由浏览器内的 ffmpeg.wasm 完成，源文件不会通过网络发送。" } },
      { q: { en: "Does reversing affect video quality?", zh: "倒放会影响画质吗？" }, a: { en: "Reversing itself is just a reorder of frames, but re-encoding is required which re-compresses. Keeping the same codec and a high bitrate minimizes visible loss.", zh: "倒放本身只是重排帧顺序，但需要重编码会再次压缩。保持相同编码与较高码率可将可见损失降到最低。" } },
      { q: { en: "Can I reverse only part of a video?", zh: "能只倒放视频的一部分吗？" }, a: { en: "Not directly. Use video-trim to cut out the segment first, then reverse that segment here, then stitch clips together in an editor if you need the full timeline.", zh: "不能直接做到。先用 video-trim 剪出片段，在此倒放，再在编辑器中拼接回完整时间线。" } },
      { q: { en: "Why does my reversed video play at the wrong speed?", zh: "为什么倒放后速度不对？" }, a: { en: "It shouldn't — reversing preserves frame rate and duration exactly. If the timing looks off, the source may have variable frame rate (VFR); re-encode it to constant frame rate with video-convert first, then reverse.", zh: "不应发生——倒放会完整保留帧率与时长。若时间不对，源可能是可变帧率（VFR），请先用 video-convert 转为恒定帧率再倒放。" } },
    ],
  },

  // ── video-mute ──
  "video-mute": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-volume","video-trim","video-convert","video-extract-audio","audio-trim"],
    intro: {
      en: "ToolConv's video muter strips the audio track from a video entirely, leaving a silent clip. When the target container can hold the same video codec, the tool runs a stream-copy operation that simply drops the audio stream without re-encoding the video — near-instant and fully lossless. This is ideal when you want to overlay your own music or narration in an editor, or when the source audio is unwanted background noise.\n\nBecause the video stream is copied bit-for-bit, there is zero quality loss and the operation finishes in seconds even for 4K files. Everything runs locally through ffmpeg.wasm, so confidential screen recordings or internal demos stay on your device.",
      zh: "ToolConv 视频静音器把视频中的音频轨道整条移除，得到一个无声片段。当目标容器可承载相同视频编码时，工具会走流复制操作，只丢弃音频流而不重编码视频——近乎瞬时且完全无损。适合后续在剪辑软件中自行配乐或配音，或源音频只是不需要的背景噪音时使用。\n\n由于视频流是逐比特复制的，零画质损失，即便是 4K 文件也几秒完成。全程通过 ffmpeg.wasm 本地运行，保密屏幕录制或内部演示始终留在你的设备上。",
    },
    howToSteps: [
      { en: "Upload the video you want to mute.", zh: "上传需要静音的视频。" },
      { en: "Confirm 'mute audio' is selected (video stream is preserved).", zh: "确认选择 mute audio（视频流保留）。" },
      { en: "Preview the silent result.", zh: "预览无声效果。" },
      { en: "Export and download the muted video.", zh: "导出并下载静音后的视频。" },
    ],
    useCases: [
      { en: "Removing background chatter from a screen recording before adding voiceover.", zh: "去掉屏幕录制的背景人声，再配上自己的解说。" },
      { en: "Stripping copyrighted music from a clip before reusing it with a new soundtrack.", zh: "移除片段中的版权音乐，换上新音轨再使用。" },
      { en: "Preparing a clean video for a sign-language overlay edit.", zh: "为手语叠加剪辑准备干净的视频。" },
      { en: "Sending a silent product demo to a translator who'll add their own narration.", zh: "把无声产品演示发给译员，由其自行配音。" },
    ],
    features: [
      { en: "Stream-copy mute — lossless and near-instant when codecs match.", zh: "流复制静音：编码一致时无损且近乎瞬时。" },
      { en: "Zero re-encoding of the video track, so quality is identical to the source.", zh: "视频轨道零重编码，画质与源完全一致。" },
      { en: "Works on 4K and long clips without breaking a sweat.", zh: "4K 与长片段也能轻松处理。" },
      { en: "Local-only — sensitive recordings never leave your device.", zh: "纯本地处理，敏感录像不离开设备。" },
    ],
    faq: [
      { q: { en: "Is muting lossless?", zh: "静音是无损的吗？" }, a: { en: "Yes. Muting drops the audio stream and copies the video stream bit-for-bit — no re-encoding, no quality loss, and it finishes in seconds even for large files.", zh: "是的。静音会丢弃音频流并逐比特复制视频流——无重编码、无画质损失，大文件也几秒完成。" } },
      { q: { en: "Is my video uploaded to mute it?", zh: "静音时视频会上传吗？" }, a: { en: "No. Muting runs locally through ffmpeg.wasm; the file stays on your device the whole time.", zh: "不会。静音通过本地 ffmpeg.wasm 完成，文件全程留在你的设备上。" } },
      { q: { en: "Can I mute only part of the audio?", zh: "能只静音一部分音频吗？" }, a: { en: "Not with this tool — it removes the whole audio track. For partial muting (e.g., silence a 10-second segment), use video-volume to lower volume to zero on that range, or edit in a video editor.", zh: "本工具不行——它移除整条音频轨道。要局部静音（如某 10 秒），请用 video-volume 把该区间音量降到零，或在视频编辑器中处理。" } },
      { q: { en: "What's the difference between mute and volume zero?", zh: "静音和音量调零有什么区别？" }, a: { en: "Mute removes the audio track entirely, shrinking the file slightly and ensuring no sound data exists. Volume zero keeps a silent audio track in the file, which some players/editors prefer for timeline continuity.", zh: "静音会整条移除音频轨道，文件略小且确保无任何声音数据；音量调零则保留一条静音音轨，部分播放器或剪辑软件在时间线连续性上更兼容。" } },
      { q: { en: "Will muting desync the video?", zh: "静音会导致视频不同步吗？" }, a: { en: "No. Only the audio stream is removed; the video stream and its timing are untouched, so the clip plays exactly as before, just silently.", zh: "不会。只移除音频流，视频流及其时间戳原样保留，片段与之前完全一致，只是无声。" } },
      { q: { en: "Can I get the audio back later?", zh: "之后还能找回音频吗？" }, a: { en: "Not from the muted file — the audio data is gone. Keep the original, or use video-extract-audio first to save the audio as a separate file before muting.", zh: "从静音文件中找不回——音频数据已被移除。请保留原始文件，或先用 video-extract-audio 把音频另存为单独文件再静音。" } },
    ],
  },

  // ── video-volume ──
  "video-volume": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-mute","video-trim","video-convert","video-extract-audio","audio-volume"],
    intro: {
      en: "ToolConv's video volume tool adjusts the loudness of a clip's audio track — boost a quiet lecture, lower a too-loud soundtrack, or normalize to a target level. ffmpeg.wasm applies the volume filter during a re-encode, with optional loudness normalization to a target of -14 LUFS (the YouTube recommendation) so your clip matches the perceived loudness of other videos on the platform.\n\nBecause the audio is re-encoded, the video stream can either be copied losslessly (when the container/codec allow) or re-encoded alongside. A preview lets you A/B the original and adjusted levels before you commit. Everything runs locally — no upload of personal or confidential footage.",
      zh: "ToolConv 视频音量工具可调整片段音频的响度——放大偏轻的讲座、降低过响的配乐，或归一化到目标电平。ffmpeg.wasm 在重编码时应用音量滤镜，可选按 -14 LUFS（YouTube 推荐值）做响度归一化，让你的片段在平台上与其他视频感知响度接近。\n\n由于音频需要重编码，视频流可按容器/编码情况选择无损复制或一并重编码。预览支持原始与调整后电平的 A/B 对比。全程本地运行，个人或保密素材不上传。",
    },
    howToSteps: [
      { en: "Upload the video whose audio you want to adjust.", zh: "上传需要调整音频的视频。" },
      { en: "Set a volume multiplier (0.1x to 5x) or pick a normalize target (-14 LUFS for web).", zh: "设置音量倍率（0.1x 到 5x）或选择归一化目标（网页用 -14 LUFS）。" },
      { en: "Optionally enable 'normalize' to even out loud and quiet parts.", zh: "可选开启 normalize 以平衡过响与过轻的部分。" },
      { en: "Preview the adjusted audio levels.", zh: "预览调整后的音频电平。" },
      { en: "Export and download the video with new audio levels.", zh: "导出并下载调整音量后的视频。" },
    ],
    useCases: [
      { en: "Boosting a quiet Zoom recording so it's audible on phone speakers.", zh: "放大偏轻的 Zoom 录像，让手机扬声器也能听清。" },
      { en: "Lowering an overly loud music bed so the voiceover sits on top.", zh: "降低过响的配乐底乐，让解说叠在上面。" },
      { en: "Normalizing a batch of clips to -14 LUFS for consistent loudness on YouTube.", zh: "把一批片段归一化到 -14 LUFS，在 YouTube 上响度一致。" },
      { en: "Reducing a clip to 0.5x volume to use as quiet background in a montage.", zh: "把片段降到 0.5x 音量，作为蒙太奇中的轻背景。" },
    ],
    features: [
      { en: "Volume multiplier from 0.1x to 5x, or one-click normalize to -14 LUFS.", zh: "音量倍率 0.1x 到 5x，或一键归一化到 -14 LUFS。" },
      { en: "Optional video stream copy (lossless) when only audio needs re-encoding.", zh: "仅音频需重编码时，可选视频流无损复制。" },
      { en: "A/B preview to compare original and adjusted levels.", zh: "A/B 预览，对比原始与调整后电平。" },
      { en: "Local-only processing — your recordings stay private.", zh: "纯本地处理，录像保持私密。" },
    ],
    faq: [
      { q: { en: "Is adjusting volume lossless?", zh: "调整音量是无损的吗？" }, a: { en: "The video stream can be copied losslessly, but the audio must be re-encoded to change its levels, which re-compresses it. Use a high audio bitrate (256 kbps+) to keep audible loss negligible.", zh: "视频流可无损复制，但音频要改变电平就必须重编码，会再次压缩。音频码率设高一些（256 kbps 以上）可将可闻损失降到忽略不计。" } },
      { q: { en: "Is my video uploaded to change its volume?", zh: "调整音量时视频会上传吗？" }, a: { en: "No. Volume adjustment runs locally via ffmpeg.wasm; the file never leaves your browser.", zh: "不会。音量调整通过本地 ffmpeg.wasm 完成，文件不离开浏览器。" } },
      { q: { en: "What does 'normalize to -14 LUFS' mean?", zh: "normalize 到 -14 LUFS 是什么意思？" }, a: { en: "LUFS measures perceived loudness. -14 LUFS is YouTube's recommended target — normalizing to it makes your clip sound about as loud as other videos on the platform, so viewers don't have to reach for the volume knob.", zh: "LUFS 衡量感知响度。-14 LUFS 是 YouTube 推荐目标，归一化到该值后你的片段在平台上与其他视频响度接近，观众无需调音量。" } },
      { q: { en: "Can I boost a very quiet recording by 5x?", zh: "能把很轻的录像放大 5x 吗？" }, a: { en: "You can, but extreme boosts also amplify background noise and hiss. For noisy recordings, normalize first, or pair this with a dedicated noise-reduction tool before boosting.", zh: "可以，但极端放大也会放大背景噪声与嘶声。对有噪声的录音，建议先归一化，或在放大前用专门的降噪工具处理。" } },
      { q: { en: "Will volume change affect the video quality?", zh: "音量调整会影响画质吗？" }, a: { en: "No. When 'copy video stream' is on, the video pixels are untouched — only the audio is re-encoded.", zh: "不会。开启 copy video stream 时，视频像素原样不动，只重编码音频。" } },
      { q: { en: "Can I set different volumes for different parts?", zh: "能对不同片段设不同音量吗？" }, a: { en: "Not in one pass. Trim the clip with video-trim, adjust each segment's volume here, then merge them in an editor for per-segment levels.", zh: "单次不行。用 video-trim 剪成多段，分别在此调整音量，再在编辑器中合并即可实现分段音量。" } },
    ],
  },

  // ── video-watermark ──
  "video-watermark": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v"],
    outputFormats: ["mp4","webm","mov","mkv"],
    maxFileSize: "500MB",
    relatedSlugs: ["image-watermark","video-convert","video-resize","video-trim","video-subtitles"],
    intro: {
      en: "ToolConv's video watermark tool overlays a text string or a PNG logo onto every frame of a clip. ffmpeg.wasm composites the overlay during a single re-encode pass, with controls for position (nine presets), size (as a percentage of frame height), opacity, and a tiling mode that repeats the mark diagonally across the frame for anti-theft coverage.\n\nBecause the watermark is burned into the video pixels, it cannot be removed by a viewer — this is the right choice when you're publishing publicly and need deterrence against re-use. For sensitive originals that should never touch a server, the entire encode runs locally in your browser. Note that burning a watermark requires a full re-encode, so it's CPU-heavy: expect roughly 2–4x realtime on a modern laptop.",
      zh: "ToolConv 视频水印工具在视频每一帧上叠加文字或 PNG Logo。ffmpeg.wasm 在一次重编码中完成叠加合成，可控制位置（九种预设）、大小（按帧高度的百分比）、不透明度，以及整图对角线平铺模式以增强防盗覆盖。\n\n由于水印是烧进视频像素的，观看者无法去除——适合公开发布且需要防止盗用的场景。对绝不应上传服务器的敏感原图，整段编码都在浏览器本地完成。注意烧录水印需完整重编码，比较吃 CPU：现代笔记本上大约 2–4 倍实时时长。",
    },
    howToSteps: [
      { en: "Upload the video you want to watermark.", zh: "上传需要加水印的视频。" },
      { en: "Choose Text mode (type your name/URL/copyright) or Image mode (upload a PNG logo).", zh: "选择文字模式（输入署名/网址/版权）或图片模式（上传 PNG Logo）。" },
      { en: "Set size, opacity, rotation, and pick a position preset (or enable tiling).", zh: "设置大小、不透明度、旋转，并选择位置预设（或开启平铺）。" },
      { en: "Preview a sampled frame to confirm placement.", zh: "预览抽样帧，确认水印位置。" },
      { en: "Export the watermarked video.", zh: "导出加水印后的视频。" },
    ],
    useCases: [
      { en: "Stamping a studio logo on client preview videos before sending them out.", zh: "在发给客户的预览视频上打上工作室 Logo。" },
      { en: "Adding a store URL watermark to product demo videos for social media.", zh: "为社交媒体上的产品演示视频加店铺网址水印。" },
      { en: "Tiling copyright text diagonally across a stock clip to deter re-upload.", zh: "在素材片段上对角线平铺版权文字以防止被搬运。" },
      { en: "Overlaying a channel name on YouTube Shorts before upload.", zh: "上传前在 YouTube Shorts 上叠加频道名。" },
    ],
    features: [
      { en: "Text and PNG-logo watermarks with independent size, opacity, and rotation.", zh: "支持文字与 PNG Logo 水印，大小、不透明度、旋转均可独立设置。" },
      { en: "Nine position presets plus diagonal tiling for anti-theft coverage.", zh: "九种位置预设，另有对角线平铺增强防盗覆盖。" },
      { en: "Watermark size scales with frame height for consistent look across resolutions.", zh: "水印大小按帧高度缩放，不同分辨率下视觉一致。" },
      { en: "Local-only — confidential footage never leaves your browser.", zh: "纯本地处理，保密素材不离开浏览器。" },
    ],
    faq: [
      { q: { en: "Is my video uploaded to add a watermark?", zh: "加水印时视频会上传吗？" }, a: { en: "No. Watermark compositing runs entirely in your browser via ffmpeg.wasm; sensitive originals stay on your device.", zh: "不会。水印合成完全由浏览器内的 ffmpeg.wasm 完成，敏感原图留在你的设备上。" } },
      { q: { en: "Can the watermark be removed later?", zh: "水印之后能去掉吗？" }, a: { en: "No — it's burned into the video pixels during encoding, so it cannot be removed by a viewer. Keep the original unwatermarked file if you ever need a clean version.", zh: "不能。水印在编码时已写入视频像素，观看者无法去除。如需干净版本，请保留未加水印的原始文件。" } },
      { q: { en: "Does watermarking require re-encoding the whole video?", zh: "加水印需要重编码整段视频吗？" }, a: { en: "Yes. Burning an overlay into pixels requires decoding every frame, compositing, and re-encoding, so it's CPU-heavy and takes roughly 2–4x realtime on a modern laptop.", zh: "需要。把叠加层烧进像素需解码每一帧、合成、再重编码，比较吃 CPU，现代笔记本上约 2–4 倍实时时长。" } },
      { q: { en: "Can I use a transparent PNG logo?", zh: "能用透明 PNG Logo 吗？" }, a: { en: "Yes. Upload a PNG with an alpha channel; the tool preserves transparency and lets you further reduce opacity if the logo is too dominant.", zh: "可以。上传带 alpha 通道的 PNG，工具会保留透明度，如觉得过于显眼还可继续调低不透明度。" } },
      { q: { en: "Will the watermark look the same on vertical and horizontal videos?", zh: "竖版和横版视频上水印效果一致吗？" }, a: { en: "Watermark size is a percentage of frame height, so it's visually consistent across orientations. Position presets map to corners/center relative to the frame, so they also behave correctly on both.", zh: "水印大小按帧高度百分比计算，不同方向视觉一致。位置预设按帧的角/中心定位，竖横版均正确。" } },
      { q: { en: "Does watermarking hurt video quality?", zh: "加水印会影响画质吗？" }, a: { en: "The compositing itself doesn't degrade pixels, but the required re-encode re-compresses the whole video. Use a high bitrate and the same codec as the source to keep loss minimal.", zh: "水印合成本身不降低像素质量，但所需的重编码会再次压缩整段视频。使用较高码率并与源相同的编码可将损失降到最低。" } },
    ],
  },

  // ── video-subtitles ──
  "video-subtitles": {
    privacyMode: "local",
    inputFormats: ["mp4","mov","mkv","webm","avi","m4v","srt","vtt","ass"],
    outputFormats: ["mp4","mkv","webm","srt","vtt"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert","video-watermark","video-trim","video-resize","video-mute"],
    intro: {
      en: "ToolConv's subtitle tool does two jobs: burn subtitles into a video as permanent on-screen text, or attach them as a soft track the viewer can toggle. It parses SRT, WebVTT (.vtt), and ASS files locally, then either composites the text onto each frame during an ffmpeg.wasm re-encode (hard subs) or remuxes the subtitle stream alongside the video without re-encoding (soft subs in MKV/MP4).\n\nFor hard subs you can choose font, size, color, outline, and position; ASS files carry their own styling and are rendered faithfully. Because the parser and renderer both run in your browser, your video and subtitle files never leave the device — important for untranslated screeners, internal training with captions, or personal recordings. Burning subtitles requires a full re-encode, so expect it to be CPU-heavy.",
      zh: "ToolConv 字幕工具承担两项任务：把字幕作为永久屏幕文字烧录进视频，或作为可由观众开关的软轨挂载。它在本地解析 SRT、WebVTT（.vtt）和 ASS 文件，然后要么在 ffmpeg.wasm 重编码时把文字合成到每一帧（硬字幕），要么把字幕流与视频一同 remux 而不重编码（MKV/MP4 中的软字幕）。\n\n硬字幕可自定义字体、字号、颜色、描边与位置；ASS 文件自带样式，会被忠实渲染。由于解析器与渲染器都在浏览器内运行，视频与字幕文件不会离开设备——对未译制的样片、带字幕的内部培训或个人录像尤为重要。烧录字幕需完整重编码，比较吃 CPU。",
    },
    howToSteps: [
      { en: "Upload the video file.", zh: "上传视频文件。" },
      { en: "Upload a subtitle file (SRT, VTT, or ASS) — or paste SRT text directly.", zh: "上传字幕文件（SRT、VTT 或 ASS），也可直接粘贴 SRT 文本。" },
      { en: "Choose 'burn in' (hard subs, permanent) or 'soft track' (toggleable in MKV/MP4).", zh: "选择 burn in（硬字幕，永久）或 soft track（MKV/MP4 中可开关）。" },
      { en: "For hard subs, set font, size, color, outline, and vertical position.", zh: "硬字幕可设置字体、字号、颜色、描边与垂直位置。" },
      { en: "Preview a sample frame, then export.", zh: "预览抽样帧，然后导出。" },
    ],
    useCases: [
      { en: "Burning English SRT subtitles into a foreign-language film clip for a social post.", zh: "把英文字幕烧进一段外语影片，用于社交发布。" },
      { en: "Attaching an SRT as a soft track to an MKV so viewers can toggle captions.", zh: "把 SRT 作为软轨挂载进 MKV，让观众可开关字幕。" },
      { en: "Rendering an ASS karaoke file with its original styling onto a music video.", zh: "把带原始样式的 ASS 卡拉 OK 文件渲染到 MV 上。" },
      { en: "Adding accessibility captions to a training video before internal distribution.", zh: "为培训视频添加无障碍字幕后再内部分发。" },
    ],
    features: [
      { en: "Parses SRT, WebVTT, and ASS subtitle formats locally.", zh: "本地解析 SRT、WebVTT、ASS 字幕格式。" },
      { en: "Hard-sub burn-in with full font/size/color/outline/position control.", zh: "硬字幕烧录，字体/字号/颜色/描边/位置均可控。" },
      { en: "Soft-subtitle remux into MKV/MP4 with zero video re-encoding.", zh: "软字幕 remux 进 MKV/MP4，视频零重编码。" },
      { en: "ASS styling preserved faithfully for advanced karaoke/effects scripts.", zh: "忠实保留 ASS 样式，支持高级卡拉 OK/特效脚本。" },
    ],
    faq: [
      { q: { en: "What's the difference between hard and soft subtitles?", zh: "硬字幕和软字幕有什么区别？" }, a: { en: "Hard subtitles are burned into the video pixels — always visible, work in every player, but cannot be turned off and require a full re-encode. Soft subtitles are a separate text track the viewer can toggle on/off; they need no re-encode but only work in players that support subtitle tracks (MKV/MP4).", zh: "硬字幕烧进视频像素，始终可见、所有播放器都支持，但无法关闭且需完整重编码；软字幕是独立文本轨，观众可开关，无需重编码，但仅在支持字幕轨的播放器（MKV/MP4）中可用。" } },
      { q: { en: "Which subtitle formats are supported?", zh: "支持哪些字幕格式？" }, a: { en: "SRT (plain text with timestamps), WebVTT (.vtt, web-standard with basic styling), and ASS (Advanced SubStation Alpha, rich styling for anime/karaoke). The tool parses all three locally in your browser.", zh: "SRT（带时间戳的纯文本）、WebVTT（.vtt，网页标准，支持基础样式）和 ASS（高级 SubStation Alpha，样式丰富，常用于动漫/卡拉 OK）。三种格式均在浏览器本地解析。" } },
      { q: { en: "Is my video or subtitle file uploaded?", zh: "视频或字幕文件会上传吗？" }, a: { en: "No. Both the subtitle parser and the video encoder (ffmpeg.wasm) run locally; your files never leave the device.", zh: "不会。字幕解析器与视频编码器（ffmpeg.wasm）均在本地运行，文件不离开设备。" } },
      { q: { en: "Can I edit the subtitle text inside the tool?", zh: "能在工具里编辑字幕文字吗？" }, a: { en: "You can paste and edit raw SRT text before burning. For timing or large edits, prepare the file in a dedicated subtitle editor and upload the finished SRT/VTT/ASS here.", zh: "烧录前可粘贴并编辑原始 SRT 文本。需调整时间轴或大改动时，请在专门字幕编辑器中准备好 SRT/VTT/ASS 再上传。" } },
      { q: { en: "Why does burning subtitles take so long?", zh: "为什么烧录字幕要那么久？" }, a: { en: "Hard-sub burn-in decodes every frame, renders text onto it, and re-encodes — a full transcode. Expect roughly 2–4x realtime on a modern laptop. Soft-subtitle remux is near-instant because the video isn't re-encoded.", zh: "硬字幕烧录需解码每一帧、渲染文字、再重编码——等于完整转码，现代笔记本上约 2–4 倍实时时长。软字幕 remux 因不重编码视频，近乎瞬时。" } },
      { q: { en: "Will subtitles display correctly on a phone?", zh: "手机上字幕会正确显示吗？" }, a: { en: "Hard subs always display correctly since they're part of the pixels. Soft subs depend on the phone player's subtitle support and font availability — if styling looks off on mobile, burn them in instead.", zh: "硬字幕因已写入像素，任何设备都正确显示；软字幕取决于手机播放器是否支持字幕轨及字体，若移动端样式异常，建议改烧硬字幕。" } },
    ],
  },
};
