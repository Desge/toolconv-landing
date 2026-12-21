// audio 工具内容 —— 7 个工具差异化正文，全部通过浏览器内 FFmpeg WASM 本地处理
import type { ToolContent } from "./tool-content";

const AUDIO_INPUTS = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "webm"];
const AUDIO_OUTPUTS = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "webm"];

export const AUDIO_CONTENT: Record<string, ToolContent> = {
  "audio-convert": {
    privacyMode: "local",
    inputFormats: ["MP3", "WAV", "OGG", "FLAC", "AAC", "M4A", "Opus", "WebM"],
    outputFormats: ["MP3", "WAV", "OGG", "FLAC", "AAC", "M4A", "Opus", "WebM"],
    relatedSlugs: ["audio-compress", "audio-trim", "audio-merge", "audio-extract"],
    description: { en: "Convert one or more audio files in your browser and download each output separately. Choose MP3, WAV, OGG, FLAC, AAC, M4A, Opus, or WebM audio.", zh: "在浏览器里转换一个或多个音频文件，再分别下载。可选择 MP3、WAV、OGG、FLAC、AAC、M4A、Opus 或 WebM 音频。" },
    intro: {
      en: "Audio Converter decodes and re-encodes audio using FFmpeg in your browser. Choose MP3 for a shareable copy or 16-bit PCM WAV when an editor expects uncompressed audio. Converting an MP3 to WAV can make it larger and cannot restore detail removed during the original compression.",
      zh: "音频转换器用浏览器中的 FFmpeg 解码并重新编码音频。分享时可以选 MP3。如果编辑器要求未压缩音频，可选 16 位 PCM WAV。把 MP3 转为 WAV 可能会增大文件，原先压缩丢掉的声音细节无法恢复。",
    },
    howToSteps: [
      { en: "Choose one or more audio files. All files in the run use the same output settings.", zh: "选择一个或多个音频文件。本次处理中的文件共用同一套输出设置。" },
      { en: "Select an output format. For example, convert a WAV voice recording to MP3 at 128 kbps, then listen to the result to judge whether it is clear enough.", zh: "选择输出格式。例如可以把 WAV 语音录音转为 128 kbps 的 MP3，试听后再判断清晰度是否够用。" },
      { en: "Click Run tool. Compare the input and result sizes, then select Download for each output you want to keep.", zh: "点击「运行工具」，比较输入和结果大小，再逐个下载要保留的输出文件。" },
    ],
    faq: [
      { q: { en: "Does the bitrate choice affect every format?", zh: "码率选项对每种格式都有效吗？" }, a: { en: "The selected bitrate applies to MP3, AAC, M4A, Opus, and WebM audio. WAV uses 16-bit PCM, FLAC uses lossless encoding, and OGG uses a fixed Vorbis quality setting.", zh: "所选码率适用于 MP3、AAC、M4A、Opus 和 WebM 音频。WAV 使用 16 位 PCM，FLAC 使用无损编码，OGG 使用固定的 Vorbis 质量设置。" } },
      { q: { en: "Can I convert a long recording on a phone?", zh: "可以在手机上转换长录音吗？" }, a: { en: "The first run downloads the browser FFmpeg engine before processing starts. Memory and CPU limits depend on the device. If the browser cannot finish, try fewer files per run or start with a short copy to check that the input opens and the output sounds as expected.", zh: "首次运行会先下载浏览器内的 FFmpeg 引擎。能否完成取决于设备的内存和 CPU。如果浏览器处理失败，可减少每次处理的文件数量，或先用短片段验证输入能否读取、输出是否符合预期。" } },
    ],
  },

  "audio-trim": {
    privacyMode: "local",
    inputFormats: AUDIO_INPUTS,
    outputFormats: AUDIO_OUTPUTS,
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-merge", "audio-volume", "audio-speed", "video-trim"],
    description: { en: "Trim one audio file to a start and end time with FFmpeg in your browser, then export MP3, WAV, OGG, FLAC, AAC, M4A, Opus, or WebM.", zh: "在浏览器中用 FFmpeg 按起止时间裁剪一个音频文件，并导出 MP3、WAV、OGG、FLAC、AAC、M4A、Opus 或 WebM。" },
    intro: {
      en: "Audio Trimmer cuts a single audio file to the start and end times you enter and re-encodes only that range with FFmpeg WASM in your browser. It uses two time fields rather than a waveform editor, so you set the boundaries as numbers or timestamps and check the downloaded result. Files are processed locally and are not uploaded.",
      zh: "音频裁剪工具按你填写的开始与结束时间裁剪一个音频文件，并通过浏览器内的 FFmpeg WASM 只重新编码所选区间。界面使用两个时间输入框而非波形编辑器，你只需用秒数或时间戳设定边界，再试听下载结果。文件在本地处理，不会上传。",
    },
    howToSteps: [
      { en: "Choose one audio file, then enter the Start time and End time. Both accept seconds such as 0 and 30 or a timestamp such as 00:00:10.", zh: "选择一个音频文件，然后填写「开始时间」与「结束时间」。可填秒数（如 0、30）或时间戳（如 00:00:10）。" },
      { en: "Pick an output format and, for lossy formats, an audio bitrate. WAV, FLAC, and OGG ignore the bitrate buttons.", zh: "选择输出格式；有损格式还可选择音频码率。WAV、FLAC 与 OGG 不使用码率按钮。" },
      { en: "Click Run tool, wait for the FFmpeg engine to finish, then play the result and download it. The original file stays unchanged on your device.", zh: "点击「运行工具」，等待 FFmpeg 引擎处理完成，再试听并下载结果。原文件在你的设备上保持不变。" },
    ],
    useCases: [
      { en: "Cutting a 90-second ringtone out of a full song when you already know the start and end seconds.", zh: "已知起止秒数时，从整首歌中截取 90 秒作为手机铃声。" },
      { en: "Removing the silence at the start of a podcast interview by starting at 00:00:12.", zh: "播客访谈开头有空白时，从 00:00:12 开始截取以去掉静音。" },
      { en: "Keeping only the relevant instruction from a voicemail before forwarding it.", zh: "转发语音留言前，只保留关键信息那一段。" },
    ],
    features: [
      { en: "Simple start/end fields for seconds or HH:MM:SS timestamps, without drawing handles on a waveform.", zh: "用简单的起止时间输入框填写秒数或 HH:MM:SS 时间戳，无需在波形上拖动手柄。" },
      { en: "Eight output formats, including lossless WAV and FLAC or compact MP3 and Opus.", zh: "支持八种输出格式，包括无损 WAV、FLAC 与紧凑的 MP3、Opus。" },
      { en: "Local FFmpeg processing — the selected range is re-encoded and downloaded without uploading the source.", zh: "本地 FFmpeg 处理——只重新编码所选区间并下载，不上传源文件。" },
    ],
    faq: [
      { q: { en: "Does trimming add fades at the cut points?", zh: "裁剪会在切口处自动加淡入淡出吗？" }, a: { en: "No. The tool passes the start and end times to FFmpeg without fade filters, so a sharp boundary can leave a small click. If you need smooth edges, trim the clip again in an audio editor that supports fades.", zh: "不会。工具只把起止时间交给 FFmpeg，没有添加淡入淡出滤镜，因此硬切口可能留下轻微咔哒声。如需平滑边缘，请在支持淡入淡出的音频编辑器中再处理。" } },
      { q: { en: "What time formats can I enter?", zh: "时间可以怎么填写？" }, a: { en: "Enter seconds such as 0 or 30, or a clock timestamp such as 00:01:15. The Start time must be earlier than the End time; otherwise FFmpeg reports an error and no download is produced.", zh: "可以填写秒数（如 0 或 30），也可以填写时钟时间戳（如 00:01:15）。开始时间必须早于结束时间，否则 FFmpeg 会报错且不会生成下载。" } },
      { q: { en: "Is my recording uploaded?", zh: "录音会被上传吗？" }, a: { en: "No. FFmpeg runs as WebAssembly inside this browser tab, so the selected segment is encoded on your device and never sent to a server.", zh: "不会。FFmpeg 作为 WebAssembly 在当前浏览器标签页中运行，所选片段在你的设备上编码，不会发送到服务器。" } },
      { q: { en: "Why does trimming re-encode my audio?", zh: "为什么裁剪会重新编码音频？" }, a: { en: "This workspace decodes the source, cuts the requested range, and encodes it into the format you choose. Exporting to WAV or FLAC keeps that result lossless; encoding to MP3 or another lossy format compresses it once more.", zh: "此工作区会解码源文件、截取指定区间，再按你选择的格式编码。导出为 WAV 或 FLAC 可保持无损；编码为 MP3 等其他有损格式会再压缩一次。" } },
      { q: { en: "Can I trim several segments at once?", zh: "能一次裁出多段吗？" }, a: { en: "No. Each run accepts one file and one start/end pair. For several clips, run the trimmer once per segment; audio-merge can join files afterward.", zh: "不能。每次运行只接受一个文件与一组起止时间。需要多段时逐个裁剪，之后可用 audio-merge 合并。" } },
    ],
  },

  "audio-merge": {
    privacyMode: "local",
    inputFormats: AUDIO_INPUTS,
    outputFormats: AUDIO_OUTPUTS,
    maxFileSize: "500MB",
    relatedSlugs: ["audio-trim", "audio-convert", "audio-volume", "audio-compress", "video-extract-audio"],
    description: { en: "Join two or more audio files into one track in your browser with FFmpeg. Files are concatenated in list order and exported as MP3, WAV, OGG, FLAC, or M4A.", zh: "在浏览器中用 FFmpeg 把两个或更多音频文件合并为一条音轨。文件按列表顺序拼接，可导出为 MP3、WAV、OGG、FLAC、AAC、M4A、Opus 或 WebM。" },
    intro: {
      en: "Audio Merger joins two or more audio files into one track with FFmpeg WASM in your browser. The files are concatenated in the order shown in the selected list, with no crossfade between them, and the result is encoded in your chosen format. Everything stays on your device and is not uploaded.",
      zh: "音频合并工具通过浏览器内的 FFmpeg WASM 把两个或更多音频文件合并为一条音轨。文件按所选列表中的显示顺序依次拼接，接缝处不添加交叉淡入淡出，结果按你选择的格式编码。全部处理都在你的设备上完成，不会上传。",
    },
    howToSteps: [
      { en: "Choose two or more audio files. They appear in the list in the order you selected them.", zh: "选择两个或更多音频文件，它们会按选择顺序出现在列表中。" },
      { en: "Check the order. Remove a file and pick it again if it is in the wrong position.", zh: "核对顺序。若某个文件位置不对，可先移除再重新选择。" },
      { en: "Choose an output format and bitrate, then click Run tool. Download the single merged file when it appears.", zh: "选择输出格式与码率，点击「运行工具」，生成后下载合并后的单个文件。" },
    ],
    useCases: [
      { en: "Joining a podcast intro, main interview, and outro that were recorded as three separate files.", zh: "把分别录制的播客开场、正片访谈与结尾合成一集。" },
      { en: "Combining two lecture recordings into one study file.", zh: "把两段课堂录音合成一个复习文件。" },
      { en: "Stitching multi-part phone voice memos into one continuous note.", zh: "把手机上分段的语音备忘拼成一条连续笔记。" },
    ],
    features: [
      { en: "Concatenates two or more inputs in the visible list order with FFmpeg's concat filter.", zh: "使用 FFmpeg 拼接滤镜，按列表显示顺序连接两个或更多输入。" },
      { en: "Exports MP3, WAV, OGG, FLAC, AAC, M4A, Opus, or WebM with selectable bitrate for lossy formats.", zh: "可导出 MP3、WAV、OGG、FLAC、AAC、M4A、Opus 或 WebM，有损格式可选择码率。" },
      { en: "Local processing — audio files stay in the browser and are not uploaded.", zh: "本地处理——音频文件留在浏览器内，不会上传。" },
    ],
    faq: [
      { q: { en: "Can I drag files to change their merge order?", zh: "能拖动文件调整合并顺序吗？" }, a: { en: "No. The list has Remove buttons only, so the merge order is the order in which you selected the files. To reorder, remove the file and select it again at the desired position.", zh: "不能。列表只提供移除按钮，合并顺序即选择文件时的顺序。如需调整，请移除后按目标位置重新选择。" } },
      { q: { en: "Does merging apply a crossfade between clips?", zh: "合并会在片段间加交叉淡入淡出吗？" }, a: { en: "No. Clips are joined end to end with no overlap or fade. If two files have a click at the join, check that their sample rates and channel layouts match, or adjust the boundary in an audio editor first.", zh: "不会。片段首尾直接相接，没有重叠或淡变。若接缝处出现咔哒声，请检查文件采样率与声道布局是否一致，或先在音频编辑器中处理边界。" } },
      { q: { en: "Can I merge files with different formats?", zh: "能合并不同格式的文件吗？" }, a: { en: "Yes for formats the browser FFmpeg build can decode, but the concat filter works most reliably when inputs share the same sample rate and channel layout. Convert mismatched files first with audio-convert if the merge fails.", zh: "可以，前提是浏览器内的 FFmpeg 能解码这些格式；但拼接滤镜在输入具有相同采样率与声道布局时最稳定。若合并失败，可先用 audio-convert 统一格式。" } },
      { q: { en: "Are my audio files uploaded to merge them?", zh: "合并时会上传我的音频吗？" }, a: { en: "No. FFmpeg WASM runs inside this browser tab, reads the files locally, and produces the merged track on your device.", zh: "不会。FFmpeg WASM 在当前浏览器标签页内运行，本地读取文件并在你的设备上生成合并音轨。" } },
      { q: { en: "Is there a limit on how many clips I can merge?", zh: "最多能合并多少段？" }, a: { en: "There is no fixed count limit, but all inputs are copied into the browser engine's memory. The workspace recommends short clips or files under 500 MB in total; large jobs may fail on phones and low-memory laptops.", zh: "没有固定数量上限，但所有输入都会载入浏览器引擎内存。工作区建议使用短片段或总计不超过 500 MB 的文件；手机与低内存笔记本可能无法处理较大的任务。" } },
    ],
  },

  "audio-compress": {
    privacyMode: "local",
    inputFormats: AUDIO_INPUTS,
    outputFormats: ["mp3"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-volume", "audio-merge", "video-compress"],
    description: { en: "Re-encode one audio file to MP3 at 320, 192, 128, 96, or 64 kbps in your browser to reduce its size.", zh: "在浏览器中把单个音频文件按 320、192、128、96 或 64 kbps 重新编码为 MP3，以减小文件体积。" },
    intro: {
      en: "Audio Compressor re-encodes one audio file to MP3 at the bitrate you pick, using FFmpeg WASM in your browser. Lower bitrates produce smaller files; the source is decoded once and encoded as constant-bitrate MP3. The result is always an MP3 file, and nothing is uploaded.",
      zh: "音频压缩工具通过浏览器内的 FFmpeg WASM，把一个音频文件按你选择的码率重新编码为 MP3。码率越低文件越小；源文件解码一次后编码为恒定码率 MP3。输出始终是 MP3 文件，不会上传任何内容。",
    },
    howToSteps: [
      { en: "Choose one audio file such as a WAV recording or an existing MP3.", zh: "选择一个音频文件，例如 WAV 录音或已有 MP3。" },
      { en: "Pick a bitrate: 320k, 192k, 128k, 96k, or 64k. For speech, 128k or 96k is often enough; use 192k or 320k for music.", zh: "选择码率：320k、192k、128k、96k 或 64k。语音通常 128k 或 96k 就够用，音乐可选 192k 或 320k。" },
      { en: "Click Run tool, compare the original and compressed sizes, then play and download the MP3.", zh: "点击「运行工具」，比较压缩前后的体积，再试听并下载 MP3。" },
    ],
    useCases: [
      { en: "Reducing a large WAV interview for an email attachment at 96k or 128k.", zh: "把较大的 WAV 访谈压到 96k 或 128k，便于作为邮件附件。" },
      { en: "Shrinking podcast episodes before upload to save hosting space.", zh: "上传前压缩播客单集以节省托管空间。" },
      { en: "Re-encoding a high-bitrate MP3 to a smaller 96k copy for a phone.", zh: "把高码率 MP3 重新编码为较小的 96k 版本供手机使用。" },
    ],
    features: [
      { en: "Five bitrate buttons from 320k down to 64k, with 192k selected by default.", zh: "提供 320k 到 64k 五档码率，默认选中 192k。" },
      { en: "Always outputs MP3, so the result plays in almost every player and device.", zh: "始终输出 MP3，几乎所有播放器与设备都能播放。" },
      { en: "Local FFmpeg WASM processing with source and result sizes shown after each run.", zh: "本地 FFmpeg WASM 处理，完成后显示原文件与结果大小。" },
    ],
    faq: [
      { q: { en: "Can I choose a format other than MP3 here?", zh: "这里能选 MP3 以外的格式吗？" }, a: { en: "No. Audio Compressor always writes MP3. To produce Opus, AAC, WAV, or another format, use audio-convert and select that format there.", zh: "不能。音频压缩工具始终输出 MP3。如需 Opus、AAC、WAV 或其他格式，请使用 audio-convert 并选择对应格式。" } },
      { q: { en: "Does it support mono downmix or preset profiles?", zh: "支持单声道下混或预设档位吗？" }, a: { en: "No. The only control is the MP3 bitrate. Channel layout is kept as in the source, so use an audio editor if you need mono downmixing or loudness presets.", zh: "不支持。唯一可调的选项是 MP3 码率，声道布局与源文件保持一致。如需单声道下混或响度预设，请使用音频编辑器。" } },
      { q: { en: "Will compressing an MP3 again lose quality?", zh: "对 MP3 再次压缩会损失音质吗？" }, a: { en: "Yes. Re-encoding a lossy file at a lower bitrate adds another generation of loss. Starting from a WAV or FLAC source gives the cleanest result.", zh: "会。对有损文件以更低码率再次编码会叠加一代损失。从 WAV 或 FLAC 源文件开始压缩效果最好。" } },
      { q: { en: "Are my audio files uploaded?", zh: "音频会被上传吗？" }, a: { en: "No. Compression happens locally in the browser through FFmpeg WASM; the file is not sent to ToolConv servers.", zh: "不会。压缩通过 FFmpeg WASM 在浏览器本地完成，文件不会发送到 ToolConv 服务器。" } },
      { q: { en: "How much smaller will my file get?", zh: "文件能缩小多少？" }, a: { en: "The result size is roughly the bitrate multiplied by duration, plus MP3 overhead. Compare the original and result sizes shown on the page after each run; the actual ratio depends on the source format and length.", zh: "结果体积大约等于码率乘以时长再加 MP3 封装开销。每次运行后可直接对比页面显示的原文件与结果大小；实际比例还取决于源格式与时长。" } },
    ],
  },

  "audio-volume": {
    privacyMode: "local",
    inputFormats: AUDIO_INPUTS,
    outputFormats: ["mp3"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-merge", "audio-compress", "video-volume"],
    description: { en: "Multiply the volume of one audio file by 0x to 3x with FFmpeg in your browser and download the result as MP3.", zh: "在浏览器中用 FFmpeg 把单个音频文件的音量乘以 0 到 3 倍，并下载为 MP3。" },
    intro: {
      en: "Audio Volume Adjuster multiplies every sample in one audio file by the volume factor you set and exports MP3 with FFmpeg WASM. The slider covers 0x (silent) to 3x, so you can lower a loud track or boost a quiet recording. It does not normalize peaks or apply a limiter, and files are processed locally without upload.",
      zh: "音量调节工具通过浏览器内的 FFmpeg WASM，把单个音频文件的每个采样乘以你设定的音量倍数，再导出 MP3。滑块范围为 0 倍（静音）到 3 倍，可用于降低过响音轨或放大较轻的录音。工具不提供峰值归一化或限幅器，文件在本地处理，不上传。",
    },
    howToSteps: [
      { en: "Choose one audio file.", zh: "选择一个音频文件。" },
      { en: "Move the Volume multiplier slider between 0 and 3. Values below 1 lower the volume; 1 leaves it unchanged; values above 1 boost it.", zh: "拖动「音量倍数」滑块（0 到 3）。小于 1 会降低音量，1 保持不变，大于 1 会放大音量。" },
      { en: "Choose an MP3 bitrate, click Run tool, then play the result to check for distortion before downloading.", zh: "选择 MP3 码率并点击「运行工具」，先试听检查是否出现失真，再下载结果。" },
    ],
    useCases: [
      { en: "Boosting a quiet phone recording by 2x so it is easier to hear.", zh: "把较轻的手机录音放大 2 倍，便于听清。" },
      { en: "Lowering a loud music clip to 0.5x before mixing speech over it elsewhere.", zh: "把过响的音乐片段降到 0.5 倍，便于与语音叠加。" },
      { en: "Creating a silent version of a clip by setting the multiplier to 0.", zh: "把倍数设为 0，生成静音版本。" },
    ],
    features: [
      { en: "Volume multiplier from 0 to 3 in 0.1 steps, with 1.5 selected by default.", zh: "音量倍数从 0 到 3，以 0.1 为步进，默认 1.5。" },
      { en: "Applies the factor to the audio track and exports MP3 at a chosen bitrate.", zh: "对音轨应用该倍数，并按所选码率导出 MP3。" },
      { en: "Local FFmpeg processing — sensitive recordings stay on your device.", zh: "本地 FFmpeg 处理，敏感录音留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Why does my boosted audio sound distorted?", zh: "为什么放大后声音失真？" }, a: { en: "Multiplying samples above the full-scale limit causes clipping. There is no limiter or normalization control in this workspace; choose a lower multiplier or start from a recording with more headroom.", zh: "采样乘以倍数后超过满刻度就会削波。本工作区没有限幅器或归一化选项；请降低倍数，或改用留有更多余量的录音。" } },
      { q: { en: "Can it normalize or auto-level loudness?", zh: "能归一化或自动匹配响度吗？" }, a: { en: "No. The tool applies a fixed gain factor only. Matching perceived loudness between clips requires measuring each clip or using a dedicated audio editor.", zh: "不能。工具只应用固定增益倍数。要匹配多段音频的感知响度，需要测量各段电平或使用专门的音频编辑器。" } },
      { q: { en: "Can I adjust volume on a video file?", zh: "能给视频文件调音量吗？" }, a: { en: "This workspace handles audio files only. For a video, use video-volume, which applies the volume filter to the audio track and outputs an MP4.", zh: "本工作区只处理音频文件。视频请使用 video-volume，它会对视频音轨应用音量滤镜并输出 MP4。" } },
      { q: { en: "Is my audio uploaded?", zh: "音频会被上传吗？" }, a: { en: "No. The volume filter runs in FFmpeg WASM inside your browser, and the output is created locally.", zh: "不会。音量滤镜在浏览器内的 FFmpeg WASM 中运行，输出在本地生成。" } },
    ],
  },

  "audio-speed": {
    privacyMode: "local",
    inputFormats: AUDIO_INPUTS,
    outputFormats: ["mp3"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-trim", "audio-convert", "audio-volume", "audio-merge", "video-speed"],
    description: { en: "Change the playback speed of one audio file from 0.5x to 2x in your browser while keeping the original pitch, and download the result as MP3.", zh: "在浏览器中把单个音频文件的播放速度调整为 0.5 到 2 倍并保持原音高，然后下载为 MP3。" },
    intro: {
      en: "Audio Speed Changer speeds up or slows down one audio file with FFmpeg's atempo filter in your browser and exports MP3. The range is 0.5x to 2x in 0.05 steps. atempo changes duration without changing pitch, so speech stays at the same voice height at faster or slower settings. Processing is local and no file is uploaded.",
      zh: "音频变速工具通过浏览器内 FFmpeg 的 atempo 滤镜加速或减速单个音频文件，并导出 MP3。速度范围为 0.5 倍到 2 倍，步进 0.05。atempo 会改变时长但保持音高，因此语音在快放或慢放时音调不变。处理在本地完成，不上传文件。",
    },
    howToSteps: [
      { en: "Choose one audio file.", zh: "选择一个音频文件。" },
      { en: "Set the Speed slider between 0.5x and 2x. For example, 0.75x slows speech and 1.5x makes a podcast shorter.", zh: "将「速度」滑块设在 0.5 到 2 倍之间。例如 0.75 倍放慢语音，1.5 倍缩短播客时长。" },
      { en: "Choose an MP3 bitrate, click Run tool, then listen to check the tempo and download the result.", zh: "选择 MP3 码率并点击「运行工具」，试听确认速度后下载结果。" },
    ],
    useCases: [
      { en: "Slowing a lecture to 0.75x for easier transcription.", zh: "把讲座放慢到 0.75 倍，便于转写。" },
      { en: "Speeding a 60-minute podcast to 1.5x for quicker review.", zh: "把 60 分钟的播客加速到 1.5 倍，更快听完。" },
      { en: "Making a slow playback of a music phrase for practice.", zh: "把一段乐句放慢，便于跟练。" },
    ],
    features: [
      { en: "Speed range 0.5x to 2x in 0.05 steps, default 1.25x.", zh: "速度范围 0.5 倍到 2 倍，步进 0.05，默认 1.25 倍。" },
      { en: "Uses FFmpeg atempo, which changes duration while keeping the original pitch.", zh: "使用 FFmpeg atempo，只改变时长并保持原音高。" },
      { en: "Exports MP3 at a selectable bitrate, processed locally in the browser.", zh: "按所选码率导出 MP3，在浏览器本地处理。" },
    ],
    faq: [
      { q: { en: "Does changing speed also change the pitch?", zh: "变速会改变音高吗？" }, a: { en: "No. The tool uses atempo, which preserves pitch. Voices and instruments keep the same key at 0.5x, 1.5x, or any other setting in the range.", zh: "不会。工具使用 atempo，会保持音高。无论 0.5 倍、1.5 倍还是范围内其他设置，人声与乐器都保持原调。" } },
      { q: { en: "Can I create a tape-style pitch shift instead?", zh: "能做成磁带式变调效果吗？" }, a: { en: "Not here. There is no pitch-shift mode or toggle. For a chipmunk or slow-down effect where pitch changes with speed, use a dedicated audio editing tool.", zh: "不能。本工具没有变调模式或开关。如需音高随速度变化的花栗鼠或降速效果，请使用专门的音频编辑工具。" } },
      { q: { en: "Can I set speeds beyond 2x?", zh: "能设置超过 2 倍的速度吗？" }, a: { en: "No. The slider stops at 0.5x and 2x. For a shorter result, apply the tool more than once or trim the clip with audio-trim first.", zh: "不能。滑块限制在 0.5 到 2 倍之间。需要更短结果时可多次处理，或先用 audio-trim 裁剪片段。" } },
      { q: { en: "Is my audio uploaded?", zh: "音频会被上传吗？" }, a: { en: "No. The atempo filter runs in FFmpeg WASM inside your browser and the MP3 is written locally.", zh: "不会。atempo 滤镜在浏览器内的 FFmpeg WASM 中运行，MP3 在本地生成。" } },
    ],
  },

  "audio-extract": {
    privacyMode: "local",
    inputFormats: ["mp4", "webm", "mov", "avi", "mkv", "flv", "wmv"],
    outputFormats: ["mp3", "wav", "ogg", "flac"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-merge", "audio-compress", "video-extract-audio"],
    description: { en: "Extract the audio track from one video file in your browser with FFmpeg and save it as MP3, WAV, OGG, or FLAC.", zh: "在浏览器中用 FFmpeg 从单个视频文件提取音轨，并保存为 MP3、WAV、OGG 或 FLAC。" },
    intro: {
      en: "Audio Extractor takes the audio stream from one video file and saves it as a standalone audio file using FFmpeg WASM in your browser. Choose MP3 for sharing, 16-bit PCM WAV or FLAC for lossless output, or OGG for a smaller open format. The whole file is converted; there are no time-range fields in this workspace.",
      zh: "音频提取工具使用浏览器内的 FFmpeg WASM，把单个视频文件中的音频流保存为独立音频文件。需要分享可选 MP3，需要无损输出可选 16 位 PCM WAV 或 FLAC，需要较小的开放格式可选 OGG。整个文件会被转换；本工作区没有时间范围输入框。",
    },
    howToSteps: [
      { en: "Choose one video file. The picker accepts MP4, WebM, MOV, AVI, MKV, FLV, and WMV.", zh: "选择一个视频文件。选择器接受 MP4、WebM、MOV、AVI、MKV、FLV 与 WMV。" },
      { en: "Pick an output format: MP3, WAV, OGG, or FLAC. For MP3, choose a bitrate from 320k to 64k; the other formats ignore the bitrate buttons.", zh: "选择输出格式：MP3、WAV、OGG 或 FLAC。MP3 可选 320k 到 64k 码率；其他格式不使用码率按钮。" },
      { en: "Click Run tool, wait for FFmpeg to demux and encode the audio, then play and download the result.", zh: "点击「运行工具」，等待 FFmpeg 分离并编码音频，再试听并下载结果。" },
    ],
    useCases: [
      { en: "Saving the soundtrack of a screen recording as MP3 for a podcast clip.", zh: "把屏幕录制的音轨保存为 MP3，用于播客片段。" },
      { en: "Extracting a lossless WAV or FLAC copy of audio from a local video file.", zh: "从本地视频文件中提取无损 WAV 或 FLAC 音频副本。" },
      { en: "Turning a recorded meeting video into an audio file that is easier to play on a phone.", zh: "把会议录像转为音频文件，方便在手机上收听。" },
    ],
    features: [
      { en: "FFmpeg WASM demuxing and encoding — works locally in the browser without uploading the video.", zh: "使用 FFmpeg WASM 解封装与编码，在浏览器本地运行，不上传视频。" },
      { en: "MP3, WAV, OGG, or FLAC output; MP3 supports five selectable bitrates.", zh: "可输出 MP3、WAV、OGG 或 FLAC；MP3 支持五档码率。" },
      { en: "Accepts common video containers: MP4, WebM, MOV, AVI, MKV, FLV, and WMV.", zh: "接受常见视频容器：MP4、WebM、MOV、AVI、MKV、FLV 与 WMV。" },
    ],
    faq: [
      { q: { en: "Can I extract only part of the video's audio?", zh: "能只提取视频中部分音频吗？" }, a: { en: "Not in this tool. Audio Extractor processes the whole file. Extract the full audio first, then use audio-trim to cut the segment you need.", zh: "本工具不能。音频提取会处理整个文件。可先提取完整音频，再用 audio-trim 裁出需要的片段。" } },
      { q: { en: "Which formats are supported?", zh: "支持哪些格式？" }, a: { en: "The file picker accepts video files with common containers such as MP4, WebM, MOV, AVI, MKV, FLV, and WMV. Whether a specific codec inside the container decodes depends on the FFmpeg WASM build; if it fails, the workspace shows an error message.", zh: "文件选择器接受 MP4、WebM、MOV、AVI、MKV、FLV、WMV 等常见容器。容器内具体编码能否解码取决于 FFmpeg WASM 构建；失败时工作区会显示错误提示。" } },
      { q: { en: "Is the extracted audio lossless?", zh: "提取出的音频是无损的吗？" }, a: { en: "WAV and FLAC preserve the decoded audio without additional lossy compression. MP3 and OGG re-encode the audio and therefore discard some detail.", zh: "WAV 与 FLAC 会保留解码后的音频，不额外进行有损压缩；MP3 与 OGG 会重新编码，因此会舍弃部分细节。" } },
      { q: { en: "Does this tool use the Web Audio API?", zh: "这个工具使用 Web Audio API 吗？" }, a: { en: "No. It uses FFmpeg compiled to WebAssembly, loaded on the first run and cached by the browser afterward.", zh: "不使用。它使用编译为 WebAssembly 的 FFmpeg，首次运行时加载，之后由浏览器缓存。" } },
    ],
  },
};
