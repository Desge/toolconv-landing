// video 工具内容 —— 11 个工具差异化正文，全部通过浏览器内 FFmpeg WASM 本地处理
import type { ToolContent } from "./tool-content";

const VIDEO_INPUTS = ["mp4", "webm", "mov", "avi", "mkv", "flv", "wmv", "3gp"];

export const VIDEO_CONTENT: Record<string, ToolContent> = {
  "video-convert": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4", "webm", "mkv", "mov", "avi"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-trim", "video-compress", "video-resize", "video-extract-audio", "gif-to-video"],
    description: { en: "Convert one or more videos between MP4, WebM, MKV, MOV, and AVI in your browser with FFmpeg. Every output is re-encoded and downloaded separately.", zh: "在浏览器中用 FFmpeg 在 MP4、WebM、MKV、MOV 与 AVI 之间转换一个或多个视频，每个输出都会重新编码并分别下载。" },
    intro: {
      en: "Video Converter re-encodes each chosen video into MP4, WebM, MKV, MOV, or AVI with FFmpeg WASM in your browser. It always performs a full re-encode rather than a stream copy: MP4, MKV, MOV, and AVI use H.264 video with AAC audio, while WebM uses VP9 video with Opus audio. The files are processed locally and are not uploaded.",
      zh: "视频转换工具通过浏览器内的 FFmpeg WASM，把选中的每个视频重新编码为 MP4、WebM、MKV、MOV 或 AVI。它始终执行完整重编码而非流复制：MP4、MKV、MOV 与 AVI 使用 H.264 视频与 AAC 音频，WebM 使用 VP9 视频与 Opus 音频。文件在本地处理，不会上传。",
    },
    howToSteps: [
      { en: "Choose one or more videos. The picker accepts MP4, WebM, MOV, AVI, MKV, FLV, WMV, and 3GP files.", zh: "选择一个或多个视频。选择器接受 MP4、WebM、MOV、AVI、MKV、FLV、WMV 与 3GP 文件。" },
      { en: "Select the output format: MP4, WebM, MKV, MOV, or AVI. All files in the run share that format.", zh: "选择输出格式：MP4、WebM、MKV、MOV 或 AVI。本次运行中的文件共用该格式。" },
      { en: "Click Run tool. Each output appears as a separate download after FFmpeg finishes; play it to check image and sound before keeping it.", zh: "点击「运行工具」。FFmpeg 完成后每个输出都会显示为独立下载项；保留前先播放检查画面与声音。" },
    ],
    useCases: [
      { en: "Turning a MOV clip into an MP4 that plays on more devices.", zh: "把 MOV 片段转为兼容性更广的 MP4。" },
      { en: "Producing a WebM file for a web page.", zh: "为网页导出 WebM 文件。" },
      { en: "Converting several short clips to MP4 with the same settings in one run.", zh: "一次运行把多个短视频按相同设置转换为 MP4。" },
    ],
    features: [
      { en: "Five output formats: MP4, WebM, MKV, MOV, and AVI.", zh: "支持五种输出格式：MP4、WebM、MKV、MOV 与 AVI。" },
      { en: "Processes multiple files in one run and offers a separate Download button for each result.", zh: "一次可处理多个文件，每个结果都有独立下载按钮。" },
      { en: "Full FFmpeg WASM re-encode in the browser; a first run downloads the engine and later runs reuse it.", zh: "在浏览器内用 FFmpeg WASM 完整重编码；首次运行下载引擎，之后复用。" },
    ],
    faq: [
      { q: { en: "Does it skip re-encoding when only the container changes?", zh: "仅更换容器时会跳过重编码吗？" }, a: { en: "No. Every conversion decodes and re-encodes with the target codecs listed above. There is no stream-copy or remux option in this workspace.", zh: "不会。每次转换都会用上述目标编码器解码并重新编码。本工作区没有流复制或 remux 选项。" } },
      { q: { en: "Which codecs does each output use?", zh: "各输出使用什么编码？" }, a: { en: "MP4, MKV, MOV, and AVI use H.264 video (ultrafast preset) with AAC audio. WebM uses VP9 video with Opus audio. MOV and MP4 also enable fast start.", zh: "MP4、MKV、MOV 与 AVI 使用 H.264 视频（ultrafast 预设）与 AAC 音频；WebM 使用 VP9 视频与 Opus 音频。MOV 与 MP4 还启用了 fast start。" } },
      { q: { en: "Why is conversion slow on a long video?", zh: "为什么转换长视频很慢？" }, a: { en: "FFmpeg runs inside the browser without hardware video encoders, so encoding time grows with duration, resolution, and frame rate. Use short clips or run the job on a desktop browser when possible.", zh: "FFmpeg 在浏览器内运行，无法使用硬件视频编码器，因此编码时间随时长、分辨率与帧率增长。建议处理短视频，或尽量在桌面浏览器中运行。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会被上传吗？" }, a: { en: "No. The file is read in the browser and passed to the local FFmpeg worker; nothing is sent to ToolConv servers.", zh: "不会。文件在浏览器中读取并交给本地 FFmpeg worker，不会发送到 ToolConv 服务器。" } },
      { q: { en: "What happens if I choose several files?", zh: "选择多个文件会怎样？" }, a: { en: "Each input is processed one after another with the same output format and settings. When the run finishes, every output has its own Download button and video preview.", zh: "每个输入会按相同输出格式与设置依次处理。运行结束后，每个输出都有独立下载按钮与视频预览。" } },
    ],
  },

  "video-extract-audio": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp3", "wav", "ogg", "flac"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-volume", "video-trim", "audio-compress"],
    description: { en: "Extract the audio from one video file as MP3, WAV, OGG, or FLAC in your browser with FFmpeg. The whole soundtrack is converted.", zh: "在浏览器中用 FFmpeg 从单个视频文件提取音频，保存为 MP3、WAV、OGG 或 FLAC。整条音轨都会被转换。" },
    intro: {
      en: "Video Extract Audio removes the video stream from one video file and encodes its soundtrack as MP3, 16-bit PCM WAV, FLAC, or OGG with FFmpeg WASM in your browser. It converts the entire audio track; there are no start or end time fields on this page. Processing stays local and the video is not uploaded.",
      zh: "视频提取音频工具通过浏览器内的 FFmpeg WASM，移除视频文件的视频流，并把音轨编码为 MP3、16 位 PCM WAV、FLAC 或 OGG。它会转换整条音轨，本页没有起止时间输入框。处理在本地完成，视频不会上传。",
    },
    howToSteps: [
      { en: "Choose one video file such as an MP4, WebM, MOV, or MKV clip.", zh: "选择一个视频文件，例如 MP4、WebM、MOV 或 MKV 片段。" },
      { en: "Pick MP3, WAV, OGG, or FLAC. If you choose MP3, select an audio bitrate from 320k to 64k.", zh: "选择 MP3、WAV、OGG 或 FLAC。选择 MP3 时，再选 320k 到 64k 的音频码率。" },
      { en: "Click Run tool, then play the extracted audio and download the file.", zh: "点击「运行工具」，试听提取出的音频并下载文件。" },
    ],
    useCases: [
      { en: "Saving the audio of a recorded presentation as MP3 for listening on the go.", zh: "把录制演示的音频保存为 MP3，方便随时收听。" },
      { en: "Archiving a video's soundtrack as lossless WAV or FLAC.", zh: "把视频音轨归档为无损 WAV 或 FLAC。" },
      { en: "Extracting the audio from a screen recording for a podcast edit.", zh: "从屏幕录制中提取音频用于播客剪辑。" },
    ],
    features: [
      { en: "Four audio outputs: MP3, WAV, OGG, and FLAC.", zh: "四种音频输出：MP3、WAV、OGG 与 FLAC。" },
      { en: "MP3 bitrate buttons from 320k to 64k; WAV, OGG, and FLAC use fixed codec settings.", zh: "MP3 提供 320k 到 64k 码率按钮；WAV、OGG 与 FLAC 使用固定编码设置。" },
      { en: "Local FFmpeg WASM processing — the video never leaves your device.", zh: "本地 FFmpeg WASM 处理，视频不离开你的设备。" },
    ],
    faq: [
      { q: { en: "Can I extract only part of the audio?", zh: "能只提取部分音频吗？" }, a: { en: "No. This page has no trim fields and converts the full soundtrack. Extract the whole audio first, then clip the segment with audio-trim or video-trim.", zh: "不能。本页没有裁剪输入框，会转换完整音轨。可先提取整条音频，再用 audio-trim 或 video-trim 截取片段。" } },
      { q: { en: "Which output should I choose for the best quality?", zh: "想要最佳音质该选哪种输出？" }, a: { en: "WAV and FLAC preserve the decoded audio without further lossy compression. Choose MP3 for compatibility or OGG when you want a smaller file; both re-encode the audio.", zh: "WAV 与 FLAC 会保留解码后的音频，不进一步有损压缩。需要兼容性选 MP3，需要更小体积选 OGG；这两种都会重新编码。" } },
      { q: { en: "Does the bitrate setting affect WAV or FLAC?", zh: "码率设置会影响 WAV 或 FLAC 吗？" }, a: { en: "No. WAV uses 16-bit PCM, FLAC is lossless, and OGG uses a fixed Vorbis quality setting. Only MP3 uses the selected bitrate.", zh: "不会。WAV 使用 16 位 PCM，FLAC 为无损，OGG 使用固定 Vorbis 质量设置；只有 MP3 使用所选码率。" } },
      { q: { en: "Is the video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. FFmpeg WASM demuxes the video and encodes the audio inside your browser; the original file stays on your device.", zh: "不会。FFmpeg WASM 在浏览器内解封装视频并编码音频，原文件留在你的设备上。" } },
    ],
  },

  "video-trim": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert", "video-extract-audio", "video-speed", "video-resize", "audio-trim"],
    description: { en: "Trim one video to a start and end time in your browser with FFmpeg stream copy and download the result as MP4.", zh: "在浏览器中用 FFmpeg 流复制按起止时间裁剪单个视频，并下载为 MP4。" },
    intro: {
      en: "Video Trimmer cuts one video to the Start time and End time you enter using FFmpeg stream copy in your browser. Because it copies compressed packets instead of re-encoding frames, it is fast, but the cut starts at the nearest keyframe rather than an exact frame. The output is always MP4, and the source never leaves your device.",
      zh: "视频裁剪工具通过浏览器内的 FFmpeg 流复制，按你填写的开始时间与结束时间裁剪单个视频。由于它直接复制压缩数据包而非重编码帧，速度很快，但切口会对齐到最近的关键帧而非精确帧。输出始终为 MP4，源文件不离开你的设备。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Enter Start time and End time as clock timestamps such as 00:00:05 and 00:00:20. The defaults are 00:00:00 and 00:00:10.", zh: "以时钟时间戳填写「开始时间」与「结束时间」，例如 00:00:05 与 00:00:20。默认值为 00:00:00 与 00:00:10。" },
      { en: "Click Run tool, play the resulting MP4 to confirm the cut, then download it.", zh: "点击「运行工具」，播放生成的 MP4 确认切口，再下载。" },
    ],
    useCases: [
      { en: "Keeping the first ten seconds of a longer screen recording for a quick preview.", zh: "截取较长屏幕录制的开头十秒作为快速预览。" },
      { en: "Cutting a short highlight from a local game recording without re-encoding.", zh: "不重编码地从本地游戏录像中剪出短高光片段。" },
      { en: "Removing the tail of a clip before sharing it.", zh: "分享前剪掉片段末尾部分。" },
    ],
    features: [
      { en: "Fast stream-copy trimming that avoids re-encoding the video and audio.", zh: "快速流复制裁剪，不重新编码视频与音频。" },
      { en: "Start and End time fields for specifying the segment.", zh: "通过开始时间与结束时间输入框指定片段范围。" },
      { en: "Outputs an MP4 file, with all processing done locally in the browser.", zh: "输出 MP4 文件，全部在浏览器本地处理。" },
    ],
    faq: [
      { q: { en: "Why does the trimmed video start a little early?", zh: "为什么裁剪后的视频会稍微提前开始？" }, a: { en: "Stream copy can only begin at a keyframe. If your Start time falls between keyframes, FFmpeg begins at the preceding keyframe, so the actual cut may differ slightly from the time you typed.", zh: "流复制只能从关键帧开始。若开始时间位于关键帧之间，FFmpeg 会从前一个关键帧开始，因此实际切口可能与你输入的时间略有差异。" } },
      { q: { en: "Can I cut to an exact frame?", zh: "能裁剪到精确帧吗？" }, a: { en: "No. This workspace only performs stream copy and offers no frame-accurate re-encode mode. For frame-exact cuts, use a desktop video editor.", zh: "不能。本工作区只执行流复制，没有帧精确重编码模式。需要精确到帧时，请使用桌面视频编辑器。" } },
      { q: { en: "Can I trim several clips at once?", zh: "能一次剪出多段吗？" }, a: { en: "No. Each run accepts one video and one start/end pair. Run the tool once per segment.", zh: "不能。每次运行只接受一个视频与一组起止时间。需要多段时请逐个处理。" } },
      { q: { en: "Why does trimming sometimes fail?", zh: "为什么裁剪有时会失败？" }, a: { en: "The command copies the existing codecs into an MP4 container, requires the End time to be later than the Start time, and needs a seekable input. If FFmpeg reports an error, check the time values or convert the source to MP4 first with video-convert.", zh: "该命令把原编码复制进 MP4 容器，要求结束时间晚于开始时间，并需要可寻址的输入文件。若 FFmpeg 报错，请检查时间值，或先用 video-convert 把源文件转为 MP4。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. Trimming runs in FFmpeg WASM inside your browser, and the output MP4 is created locally.", zh: "不会。裁剪在浏览器内的 FFmpeg WASM 中运行，输出的 MP4 在本地生成。" } },
    ],
  },

  "video-resize": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert", "video-compress", "video-trim", "video-rotate", "video-to-gif"],
    description: { en: "Resize one video to an exact pixel width and height in your browser with FFmpeg and download the result as MP4.", zh: "在浏览器中用 FFmpeg 把单个视频调整为指定像素宽高，并下载为 MP4。" },
    intro: {
      en: "Video Resizer re-encodes one video to the exact width and height you enter using FFmpeg WASM in your browser. The video is scaled with FFmpeg's scale filter and encoded as H.264 MP4, while the existing audio stream is copied without re-encoding. It does not offer aspect-ratio presets, padding, or blur backgrounds; choose dimensions that match the ratio you want.",
      zh: "视频尺寸工具通过浏览器内的 FFmpeg WASM，把单个视频重新编码为你填写的精确宽度与高度。视频经 FFmpeg scale 滤镜缩放并编码为 H.264 MP4，原有音频流则直接复制而不重编码。工具不提供宽高比预设、留白或模糊背景，请直接填写目标比例对应的尺寸。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Enter the Width and Height in pixels. The defaults are 1280 by 720; the output uses these exact numbers.", zh: "填写像素「宽度」与「高度」，默认 1280 × 720；输出严格使用这两个数值。" },
      { en: "Click Run tool, inspect the resized video, and download the MP4.", zh: "点击「运行工具」，检查调整后的视频，再下载 MP4。" },
    ],
    useCases: [
      { en: "Making a 4K recording smaller by setting 1920 by 1080.", zh: "把 4K 录制设为 1920 × 1080 以减小尺寸。" },
      { en: "Preparing a 640 by 360 MP4 for a small embedded player.", zh: "为小尺寸嵌入播放器准备 640 × 360 的 MP4。" },
      { en: "Changing a recording to match a specific width and height required by a form.", zh: "把录像改为表单要求的指定宽高。" },
    ],
    features: [
      { en: "Exact width and height inputs in pixels, with no forced aspect-ratio lock.", zh: "按像素填写精确宽高，不强制锁定宽高比。" },
      { en: "Re-encodes video as H.264 MP4 while copying the audio stream unchanged.", zh: "把视频重编码为 H.264 MP4，同时原样复制音频流。" },
      { en: "Local FFmpeg WASM processing — the source stays on your device.", zh: "本地 FFmpeg WASM 处理，源文件留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Does resizing keep the original aspect ratio?", zh: "调整尺寸会保持原宽高比吗？" }, a: { en: "Only if the width and height you enter have the same ratio. The tool writes your values directly into the scale filter, so a mismatched ratio stretches the picture. Calculate the matching height or width yourself if you want to preserve it.", zh: "只有你填写的宽高比与原视频一致时才会保持。工具会把你输入的数值直接写入缩放滤镜，比例不匹配会拉伸画面。若要保持比例，请自行计算对应的宽度或高度。" } },
      { q: { en: "Does it have 9:16 or 16:9 presets?", zh: "有 9:16 或 16:9 预设吗？" }, a: { en: "No. Enter the pixel dimensions directly; there are no ratio presets, letterbox padding, crop modes, or blurred background options in this workspace.", zh: "没有。请直接填写像素尺寸；本工作区没有比例预设、留白填充、裁切模式或模糊背景选项。" } },
      { q: { en: "Will resizing make the file smaller?", zh: "调整尺寸会让文件变小吗？" }, a: { en: "Usually smaller dimensions reduce the file, but the output is re-encoded with the same H.264 preset and no bitrate control, so compare the displayed sizes after running.", zh: "通常尺寸变小会让文件变小，但输出使用相同的 H.264 预设且没有码率控制，请在运行后对比显示的体积。" } },
      { q: { en: "Is the audio re-encoded?", zh: "音频会被重新编码吗？" }, a: { en: "No. The video stream is resized and encoded, while the audio stream is copied as-is. If the source audio codec is not compatible with MP4, convert the file with video-convert first.", zh: "不会。只对视频流缩放并编码，音频流原样复制。若源音频编码与 MP4 不兼容，请先用 video-convert 转换文件。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. Scaling and encoding happen locally in the browser through FFmpeg WASM.", zh: "不会。缩放与编码通过 FFmpeg WASM 在浏览器本地完成。" } },
    ],
  },

  "video-rotate": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert", "video-resize", "video-trim", "image-rotate", "video-mute"],
    description: { en: "Rotate one video by 90, 180, or 270 degrees or flip it horizontally or vertically in your browser with FFmpeg, then download an MP4.", zh: "在浏览器中用 FFmpeg 把单个视频旋转 90、180 或 270 度，或水平/垂直翻转，然后下载 MP4。" },
    intro: {
      en: "Video Rotator applies one transform to a video with FFmpeg WASM: rotate 90 degrees, 180 degrees, or 270 degrees, or flip horizontally or vertically. The transformed frames are re-encoded as H.264 MP4 with the original audio copied across. Rotation changes the pixels themselves, so it does not rely on player metadata.",
      zh: "视频旋转工具通过浏览器内的 FFmpeg WASM 对视频应用一种变换：旋转 90、180 或 270 度，或水平/垂直翻转。变换后的画面会重新编码为 H.264 MP4，原有音频直接复制。旋转直接改变像素，不依赖播放器的元数据标志。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Select one of the five buttons: 90°, 180°, 270°, Flip H, or Flip V.", zh: "在五个按钮中选择一个：90°、180°、270°、水平翻转或垂直翻转。" },
      { en: "Click Run tool, check the orientation in the video preview, and download the MP4.", zh: "点击「运行工具」，在视频预览中确认方向后下载 MP4。" },
    ],
    useCases: [
      { en: "Turning a sideways phone video upright by rotating it 90 degrees.", zh: "把横着的手机视频旋转 90 度使其正立。" },
      { en: "Flipping a recorded demo horizontally for a mirrored tutorial.", zh: "把演示录像水平翻转用于镜像教程。" },
      { en: "Correcting a clip that was recorded upside down with a 180-degree rotation.", zh: "用 180 度旋转修正倒置录制的片段。" },
    ],
    features: [
      { en: "Five transforms: 90°, 180°, 270° rotation, horizontal flip, and vertical flip.", zh: "五种变换：90°、180°、270° 旋转，水平翻转与垂直翻转。" },
      { en: "Re-encodes the rotated picture as H.264 MP4 and copies the audio stream unchanged.", zh: "将旋转后的画面重编码为 H.264 MP4，并原样复制音频流。" },
      { en: "Local processing — no upload and no dependency on metadata rotation flags.", zh: "本地处理，不上传，也不依赖元数据旋转标志。" },
    ],
    faq: [
      { q: { en: "Does rotation use metadata or re-encode the pixels?", zh: "旋转是改元数据还是重编码像素？" }, a: { en: "It re-encodes the pixels with FFmpeg's transpose or flip filters, so every player shows the rotated picture without reading a rotation flag. This takes longer than a metadata-only change.", zh: "它会用 FFmpeg 的 transpose 或翻转滤镜重编码像素，因此所有播放器无需读取旋转标志即可显示旋转后的画面。这比仅改元数据耗时更长。" } },
      { q: { en: "Can I rotate and flip in one pass?", zh: "能一次同时旋转和翻转吗？" }, a: { en: "No. Only one of the five transforms is applied per run. Run the tool a second time on the output if you need to combine two transforms.", zh: "不能。每次运行只应用五种变换中的一种。需要组合两种变换时，对输出结果再运行一次。" } },
      { q: { en: "Does 90-degree rotation change the dimensions?", zh: "90 度旋转会改变尺寸吗？" }, a: { en: "Yes. A 90 or 270 degree rotation swaps width and height, while 180 degree rotation and the two flips keep the original dimensions.", zh: "会。90 或 270 度旋转会互换宽度与高度；180 度旋转与两种翻转保持原尺寸。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. FFmpeg WASM performs the transform inside your browser and writes the result locally.", zh: "不会。FFmpeg WASM 在浏览器内完成变换并本地生成结果。" } },
    ],
  },

  "video-speed": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-trim", "video-convert", "video-reverse", "video-resize", "audio-speed"],
    description: { en: "Speed up or slow down one video from 0.5x to 2x in your browser with FFmpeg. Video timing is retimed and audio pitch stays unchanged.", zh: "在浏览器中用 FFmpeg 把单个视频加速或减速到 0.5 至 2 倍。视频时长会改变，音频音高保持不变。" },
    intro: {
      en: "Video Speed Changer adjusts one video's playback rate between 0.5x and 2x using FFmpeg WASM in your browser. The video timing is retimed with setpts and the audio is processed with atempo, which keeps the voice pitch unchanged. The output is an H.264/AAC MP4, and the file is processed locally without upload.",
      zh: "视频变速工具通过浏览器内的 FFmpeg WASM，把单个视频的播放速度调整到 0.5 至 2 倍。视频时间轴用 setpts 重定时，音频用 atempo 处理以保持人声音高不变。输出为 H.264/AAC MP4，文件在本地处理，不上传。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Set the Speed slider between 0.5x and 2x in 0.05 steps; the default is 1.25x.", zh: "把「速度」滑块设在 0.5 到 2 倍之间，步进 0.05，默认 1.25 倍。" },
      { en: "Click Run tool, review the retimed video, and download the MP4.", zh: "点击「运行工具」，查看变速后的视频并下载 MP4。" },
    ],
    useCases: [
      { en: "Speeding a 40-minute lecture to 1.5x for quicker review.", zh: "把 40 分钟讲座加速到 1.5 倍，更快复习。" },
      { en: "Slowing a short action clip to 0.5x for closer inspection.", zh: "把短动作片段放慢到 0.5 倍仔细查看。" },
      { en: "Shortening a demo clip before sharing it.", zh: "分享前缩短演示片段。" },
    ],
    features: [
      { en: "Speed slider from 0.5x to 2x in 0.05 steps, default 1.25x.", zh: "速度滑块 0.5 到 2 倍，步进 0.05，默认 1.25 倍。" },
      { en: "Retimes both video and audio while keeping the original audio pitch via atempo.", zh: "同时对视频与音频重定时，并用 atempo 保持原音高。" },
      { en: "Outputs H.264/AAC MP4 locally in the browser without uploading.", zh: "在浏览器本地输出 H.264/AAC MP4，不上传。" },
    ],
    faq: [
      { q: { en: "Does the audio pitch change when I speed up the video?", zh: "视频加速后音频音高会变吗？" }, a: { en: "No. The tool always applies FFmpeg's atempo filter to the audio, so voices keep their original pitch. There is no pitch-shift toggle on this page.", zh: "不会。工具始终对音频应用 FFmpeg 的 atempo 滤镜，人声保持原音高。本页没有变调开关。" } },
      { q: { en: "Can I set 4x or 0.25x speed?", zh: "能设置 4 倍或 0.25 倍速度吗？" }, a: { en: "No. The slider ranges from 0.5x to 2x. For a faster result, run the tool again on its output, or trim the clip with video-trim first.", zh: "不能。滑块范围是 0.5 到 2 倍。需要更快结果时可对输出再运行一次，或先用 video-trim 裁剪片段。" } },
      { q: { en: "Does the output keep the audio and video in sync?", zh: "输出会保持音画同步吗？" }, a: { en: "The same speed factor is applied to both streams, so they remain aligned. Playing a source with unusual variable frame timing may still show small differences; check the result after running.", zh: "视频与音频应用相同的速度系数，因此保持对齐。源文件若帧时间可变，仍可能出现细小差异；运行后请检查结果。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. Retiming and encoding happen inside the browser through FFmpeg WASM.", zh: "不会。重定时与编码通过 FFmpeg WASM 在浏览器内完成。" } },
    ],
  },

  "video-reverse": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-speed", "video-trim", "video-convert", "video-rotate", "video-mute"],
    description: { en: "Reverse one video and its audio in your browser with FFmpeg and download the result as MP4.", zh: "在浏览器中用 FFmpeg 倒放单个视频及其音频，并下载为 MP4。" },
    intro: {
      en: "Video Reverse plays one video backwards using FFmpeg's reverse and areverse filters in your browser. Both the picture and the audio track are reversed; there is no audio mode selector. The output is an H.264/AAC MP4. Reversing loads the whole clip into memory, so short clips work best.",
      zh: "视频倒放工具通过浏览器内的 FFmpeg reverse 与 areverse 滤镜，把单个视频倒着播放。画面与音频都会被倒放，没有音频模式选择器。输出为 H.264/AAC MP4。倒放会把整段片段载入内存，因此更适合短视频。",
    },
    howToSteps: [
      { en: "Choose one video file. Keep it short if you are working on a phone or low-memory computer.", zh: "选择一个视频文件。若使用手机或低内存电脑，建议选择短视频。" },
      { en: "Click Run tool. No extra options are needed; audio is reversed together with the video.", zh: "点击「运行工具」。无需其他选项，音频会与视频一起倒放。" },
      { en: "Play the result to confirm the reverse playback, then download the MP4.", zh: "播放结果确认倒放效果，再下载 MP4。" },
    ],
    useCases: [
      { en: "Creating a rewind effect for a short comedy clip.", zh: "为短视频制作倒放喜剧效果。" },
      { en: "Reversing flowing water or smoke footage for abstract B-roll.", zh: "倒放流水或烟雾素材，制作抽象空镜。" },
      { en: "Reviewing a short motion in reverse.", zh: "倒序回看一段简短动作。" },
    ],
    features: [
      { en: "Reverses both video frames and the audio track with FFmpeg reverse and areverse.", zh: "使用 FFmpeg reverse 与 areverse 同时倒放视频帧与音频。" },
      { en: "Exports an H.264/AAC MP4 file created locally in the browser.", zh: "在浏览器本地生成并导出 H.264/AAC MP4 文件。" },
      { en: "No upload — the clip stays on your device throughout processing.", zh: "无上传，片段在整个处理过程中留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Can I keep the audio forward or mute it while reversing the video?", zh: "能只倒放画面而保持音频正向或静音吗？" }, a: { en: "No. This workspace reverses the audio track together with the video and has no audio-mode controls. If you need silent reversed video, run video-mute on the reversed output.", zh: "不能。本工作区会把音频与视频一起倒放，没有音频模式选项。若需要无声倒放视频，可对倒放结果再运行 video-mute。" } },
      { q: { en: "Why does reversing fail on a long video?", zh: "为什么长视频倒放会失败？" }, a: { en: "The reverse filter buffers the whole clip before writing frames, which quickly exhausts browser memory. Trim the relevant segment with video-trim first, then reverse the shorter file.", zh: "reverse 滤镜需要先缓存整段片段再写出帧，容易耗尽浏览器内存。可先用 video-trim 截取需要的片段，再倒放较短的文件。" } },
      { q: { en: "Is the reversed video re-encoded?", zh: "倒放视频会被重新编码吗？" }, a: { en: "Yes. Frames must be reordered and encoded again, so the output is a new H.264/AAC MP4 rather than a copy of the source stream.", zh: "会。帧顺序需要重排后再编码，因此输出是新的 H.264/AAC MP4，而非源流的复制。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. Reversal runs in FFmpeg WASM inside your browser, and the result is written locally.", zh: "不会。倒放在浏览器内的 FFmpeg WASM 中运行，结果在本地生成。" } },
    ],
  },

  "video-mute": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-volume", "video-trim", "video-convert", "video-extract-audio", "audio-trim"],
    description: { en: "Remove the audio track from one video in your browser with FFmpeg stream copy and download a silent MP4.", zh: "在浏览器中用 FFmpeg 流复制移除单个视频的音频轨道，并下载无声 MP4。" },
    intro: {
      en: "Video Mute removes the audio stream from one video and copies the video stream without re-encoding and writes an MP4. There are no extra controls: the tool always drops the whole audio track. Processing runs in FFmpeg WASM in your browser, so the clip is not uploaded.",
      zh: "视频静音工具移除单个视频的音频流，并在不重编码视频流的情况下写出 MP4。界面没有额外控件，工具始终移除整条音频轨道。处理通过浏览器内的 FFmpeg WASM 完成，片段不会上传。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Click Run tool. The audio track is removed and the video stream is copied into an MP4.", zh: "点击「运行工具」。音频轨道被移除，视频流被复制进 MP4。" },
      { en: "Play the silent result to confirm, then download the MP4.", zh: "播放无声结果确认后下载 MP4。" },
    ],
    useCases: [
      { en: "Preparing a silent screen recording before adding a separate voiceover.", zh: "添加单独旁白前先制作无声屏幕录制。" },
      { en: "Removing unwanted background audio from a clip before reusing it.", zh: "在再次使用片段前去除不需要的背景音频。" },
      { en: "Saving an audio-free copy of a local video for editing.", zh: "保存无音频的本地视频副本用于剪辑。" },
    ],
    features: [
      { en: "Copies the video stream without re-encoding and drops the audio with -an.", zh: "使用 -an 移除音频，并直接复制视频流而不重编码。" },
      { en: "Outputs a silent MP4 file processed locally in the browser.", zh: "在浏览器本地处理并输出无声 MP4 文件。" },
      { en: "No upload — the source stays on your device.", zh: "无上传，源文件留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Can I mute only part of the video?", zh: "能只静音视频的一部分吗？" }, a: { en: "No. Video Mute removes the entire audio stream. For partial segments, use a desktop video editor; the volume slider in video-volume applies one factor to the whole track.", zh: "不能。视频静音会移除整条音频流。局部静音请使用桌面视频编辑器；video-volume 的音量滑块作用于整条音轨。" } },
      { q: { en: "Does muting reduce video quality?", zh: "静音会降低视频画质吗？" }, a: { en: "No. The video stream is copied, so picture quality is unchanged. Only the audio track is removed.", zh: "不会。视频流直接复制，画面画质不变，只移除音频轨道。" } },
      { q: { en: "Why does muting fail on some files?", zh: "为什么某些文件静音会失败？" }, a: { en: "The tool copies the existing video codec into an MP4 container. If the source video codec is not accepted by MP4, convert it to MP4 with video-convert first, then mute it.", zh: "工具会把现有视频编码复制进 MP4 容器。若源视频编码不被 MP4 接受，请先用 video-convert 转为 MP4 再静音。" } },
      { q: { en: "Can I get the removed audio back from the output?", zh: "能从输出文件找回被移除的音频吗？" }, a: { en: "No. The audio is not included in the muted file. Keep the original, or use video-extract-audio first to save a separate audio copy.", zh: "不能。静音文件不包含音频。请保留原始文件，或先用 video-extract-audio 另存一份音频。" } },
    ],
  },

  "video-volume": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-mute", "video-trim", "video-convert", "video-extract-audio", "audio-volume"],
    description: { en: "Multiply the audio volume of one video by 0x to 3x in your browser with FFmpeg while copying the video stream, then download an MP4.", zh: "在浏览器中用 FFmpeg 把单个视频的音频音量乘以 0 到 3 倍并复制视频流，然后下载 MP4。" },
    intro: {
      en: "Video Volume Adjuster applies a volume multiplier to one video's audio track using FFmpeg WASM in your browser. The slider covers 0x (silent) to 3x. The audio is re-encoded as AAC while the video stream is copied unchanged, producing an MP4. There is no loudness normalization or limiter control.",
      zh: "视频音量工具通过浏览器内的 FFmpeg WASM，对单个视频的音轨施加音量倍数。滑块范围为 0 倍（静音）到 3 倍。音频重新编码为 AAC，视频流原样复制，输出 MP4。工具不提供响度归一化或限幅器控制。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Set the Volume multiplier slider between 0 and 3. Values below 1 lower the sound; values above 1 boost it.", zh: "把「音量倍数」滑块设在 0 到 3 之间。小于 1 降低音量，大于 1 放大音量。" },
      { en: "Click Run tool, play the result to check the audio level, then download the MP4.", zh: "点击「运行工具」，试听确认音量后下载 MP4。" },
    ],
    useCases: [
      { en: "Boosting a quiet screen recording by 2x so speech is easier to hear.", zh: "把偏轻的屏幕录制放大 2 倍，让语音更容易听清。" },
      { en: "Lowering a loud music clip to 0.5x before adding a voiceover elsewhere.", zh: "把过响的音乐片段降到 0.5 倍，便于另行添加旁白。" },
      { en: "Muting a video while keeping an audio track by setting the multiplier to 0.", zh: "把倍数设为 0，在保留音轨的情况下让视频静音。" },
    ],
    features: [
      { en: "Volume multiplier from 0 to 3 in 0.1 steps, default 1.5.", zh: "音量倍数 0 到 3，步进 0.1，默认 1.5。" },
      { en: "Re-encodes audio as AAC while copying the video stream into an MP4.", zh: "音频重编码为 AAC，视频流直接复制进 MP4。" },
      { en: "Local FFmpeg WASM processing without upload.", zh: "本地 FFmpeg WASM 处理，不上传。" },
    ],
    faq: [
      { q: { en: "Can it normalize loudness to -14 LUFS?", zh: "能按 -14 LUFS 做响度归一化吗？" }, a: { en: "No. The workspace only offers the 0x–3x volume slider; it does not measure loudness or apply LUFS normalization or a limiter.", zh: "不能。本工作区只提供 0 到 3 倍音量滑块，不测量响度，也不做 LUFS 归一化或限幅。" } },
      { q: { en: "Does changing volume affect video quality?", zh: "调音量会影响视频画质吗？" }, a: { en: "No. The video stream is copied without re-encoding. Only the audio track is filtered and re-encoded as AAC.", zh: "不会。视频流直接复制而不重编码，只对音频轨道施加滤镜并编码为 AAC。" } },
      { q: { en: "Why is the boosted audio distorted?", zh: "为什么放大后的音频失真？" }, a: { en: "A factor above 1 multiplies samples and can push peaks past full scale, which clips. Use a smaller multiplier or lower the source level in an editor first.", zh: "大于 1 的倍数会放大采样，可能把峰值推过满刻度而削波。请使用较小的倍数，或先在编辑器中降低源音量。" } },
      { q: { en: "Is my video uploaded?", zh: "视频会上传吗？" }, a: { en: "No. FFmpeg WASM processes the file locally inside the browser.", zh: "不会。FFmpeg WASM 在浏览器内本地处理文件。" } },
    ],
  },

  "video-watermark": {
    privacyMode: "local",
    inputFormats: VIDEO_INPUTS,
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["image-watermark", "video-convert", "video-resize", "video-trim", "video-subtitles"],
    description: { en: "Add a text watermark to the upper-left corner of one video in your browser with FFmpeg and download the result as MP4.", zh: "在浏览器中用 FFmpeg 在单个视频左上角添加文字水印，并下载为 MP4。" },
    intro: {
      en: "Video Watermark draws a text string onto every frame of one video using FFmpeg's drawtext filter in your browser. The text appears at the top-left with a 20-pixel inset, white 32-pixel lettering, and a translucent dark box. The video is re-encoded as H.264 MP4 with the audio copied across; logo images and position presets are not supported.",
      zh: "视频水印工具通过浏览器内 FFmpeg 的 drawtext 滤镜，在单个视频的每一帧上绘制一段文字。水印位于左上角，距边缘 20 像素，使用白色 32 像素文字并带半透明深色底框。视频重编码为 H.264 MP4，音频直接复制；不支持图片 Logo 与位置预设。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Type the Watermark text. The default is ToolConv; avoid characters that break the filter if possible.", zh: "填写「水印文字」，默认为 ToolConv；尽量避免使用会破坏滤镜语法的字符。" },
      { en: "Click Run tool, check the top-left text in the preview, then download the MP4.", zh: "点击「运行工具」，在预览中检查左上角文字后下载 MP4。" },
    ],
    useCases: [
      { en: "Putting a channel name or handle on a clip before publishing it.", zh: "发布前在片段上添加频道名或账号标识。" },
      { en: "Marking a client preview with a short text label.", zh: "在客户预览视频上添加简短文字标记。" },
      { en: "Adding a simple copyright notice to a short demo.", zh: "为简短演示添加简单的版权文字。" },
    ],
    features: [
      { en: "Text-only watermark drawn by FFmpeg drawtext at the top-left corner.", zh: "使用 FFmpeg drawtext 在左上角绘制纯文字水印。" },
      { en: "Fixed readable styling: 32 px white text on a translucent black box.", zh: "固定可读样式：32 像素白色文字配半透明黑色底框。" },
      { en: "Re-encodes video as H.264 MP4 and copies the audio; processed locally without upload.", zh: "把视频重编码为 H.264 MP4 并复制音频，本地处理不上传。" },
    ],
    faq: [
      { q: { en: "Can I use a PNG logo as the watermark?", zh: "能用 PNG Logo 作为水印吗？" }, a: { en: "No. This workspace only accepts text. For image overlays, use a desktop video editor or compose the logo with another tool first.", zh: "不能。本工作区只接受文字。需要图片叠加时，请使用桌面视频编辑器或先用其他工具合成 Logo。" } },
      { q: { en: "Can I change the position, size, opacity, or add tiling?", zh: "能改位置、大小、不透明度或平铺吗？" }, a: { en: "No. The watermark position (top-left), size, box color, and opacity are fixed by the command. Only the text string is editable on this page.", zh: "不能。水印位置（左上角）、大小、底框颜色与不透明度由命令固定，本页只能修改文字内容。" } },
      { q: { en: "Why did watermarking fail with an error?", zh: "为什么加水印会报错？" }, a: { en: "The FFmpeg build must support the drawtext filter and a usable font. Special characters such as colons, quotes, or brackets are escaped, but complex text or unsupported builds can fail; try plain letters and numbers if you see an error.", zh: "FFmpeg 构建需支持 drawtext 滤镜和可用字体。冒号、引号或方括号等特殊字符会被转义，但复杂文字或不支持的构建仍可能失败；遇到报错时可先改用普通字母与数字。" } },
      { q: { en: "Does watermarking re-encode the video?", zh: "加水印会重新编码视频吗？" }, a: { en: "Yes. Burning text into frames requires decoding and re-encoding the video as H.264. The audio stream is copied unchanged.", zh: "会。把文字烧进画面需要解码并重编码为 H.264 视频，音频流则原样复制。" } },
    ],
  },

  "video-subtitles": {
    privacyMode: "local",
    inputFormats: [...VIDEO_INPUTS, "srt"],
    outputFormats: ["mp4"],
    maxFileSize: "500MB",
    relatedSlugs: ["video-convert", "video-watermark", "video-trim", "video-resize", "video-mute"],
    description: { en: "Burn an SRT subtitle file into one video in your browser with FFmpeg and download the subtitled MP4.", zh: "在浏览器中用 FFmpeg 把 SRT 字幕文件烧录进单个视频，并下载带字幕的 MP4。" },
    intro: {
      en: "Video Subtitles burns a separate SRT subtitle file into the picture of one video with FFmpeg's subtitles filter in your browser. You choose the video and an SRT file, and the tool re-encodes the video as H.264 MP4 with the existing audio copied across. There are no soft-subtitle or styling controls in this workspace.",
      zh: "视频字幕工具通过浏览器内 FFmpeg 的 subtitles 滤镜，把单独的 SRT 字幕文件烧录进单个视频的画面。你只需选择视频与 SRT 文件，工具会把视频重编码为 H.264 MP4，原有音频直接复制。本工作区不提供软字幕或样式控制。",
    },
    howToSteps: [
      { en: "Choose one video file.", zh: "选择一个视频文件。" },
      { en: "Choose the SRT subtitle file in the second picker. SRT is required before running the tool.", zh: "在第二个选择器中选择 SRT 字幕文件。运行前必须提供 SRT 文件。" },
      { en: "Click Run tool, check the burned-in captions in the preview, then download the MP4.", zh: "点击「运行工具」，在预览中检查烧录字幕，然后下载 MP4。" },
    ],
    useCases: [
      { en: "Burning English SRT captions into a short video for social media.", zh: "把英文字幕 SRT 烧录进短视频，用于社交媒体发布。" },
      { en: "Adding permanent captions to a training clip so they appear in every player.", zh: "为培训片段添加永久字幕，确保所有播放器都能显示。" },
      { en: "Hard-coding subtitles for a muted video that will autoplay on a web page.", zh: "为网页自动播放的无声视频硬编码字幕。" },
    ],
    features: [
      { en: "Accepts one video file plus one SRT subtitle file and burns captions into the picture.", zh: "接受一个视频文件与一个 SRT 字幕文件，把字幕烧录进画面。" },
      { en: "Uses FFmpeg's subtitles filter and outputs an H.264 MP4 with the original audio copied.", zh: "使用 FFmpeg subtitles 滤镜，输出 H.264 MP4 并复制原有音频。" },
      { en: "Local processing — both video and subtitle files stay on your device.", zh: "本地处理，视频与字幕文件都留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Can I add soft subtitles that viewers can switch off?", zh: "能添加观众可关闭的软字幕吗？" }, a: { en: "No. This workspace only burns subtitles into the video frames with libass inside FFmpeg. For a toggleable subtitle track, remux the video with a desktop tool such as MKVToolNix.", zh: "不能。本工作区只用 FFmpeg 内核的 libass 把字幕烧录进画面。需要可开关的字幕轨时，请用 MKVToolNix 等桌面工具重新封装。" } },
      { q: { en: "Which subtitle formats are accepted?", zh: "接受哪些字幕格式？" }, a: { en: "The second file picker accepts .srt files (and plain text). WebVTT and ASS are not exposed as separate options; convert them to SRT before uploading if needed.", zh: "第二个文件选择器接受 .srt 文件（以及纯文本）。WebVTT 与 ASS 没有单独选项；如需使用，请先转换为 SRT 再上传。" } },
      { q: { en: "Can I change the subtitle font, size, or color?", zh: "能修改字幕字体、字号或颜色吗？" }, a: { en: "No. FFmpeg renders the SRT with its default subtitle style because this page has no font or color controls. For styled captions, prepare an ASS file and burn it in a desktop editor.", zh: "不能。由于本页没有字体或颜色控件，FFmpeg 会使用默认字幕样式渲染 SRT。需要自定义样式时，请准备 ASS 文件并在桌面编辑器中烧录。" } },
      { q: { en: "Why does the subtitled video take longer to process?", zh: "为什么加字幕后处理更慢？" }, a: { en: "Burning subtitles decodes every frame, draws the text, and re-encodes the video as H.264. The audio is copied, so only the video pass is re-encoded.", zh: "烧录字幕需要解码每一帧、绘制文字并将视频重编码为 H.264。音频直接复制，因此只有视频需要重编码。" } },
      { q: { en: "Is my video or subtitle file uploaded?", zh: "视频或字幕文件会上传吗？" }, a: { en: "No. FFmpeg WASM runs inside your browser with both files supplied locally.", zh: "不会。FFmpeg WASM 在浏览器内运行，两个文件都从本地提供。" } },
    ],
  },
};
