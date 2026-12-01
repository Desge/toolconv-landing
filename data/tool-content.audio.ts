// audio 工具内容 —— 7 个工具差异化正文，全部本地浏览器 Web Audio API 处理
import type { ToolContent } from "./tool-content";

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
      { q: { en: "Can I convert a long recording on a phone?", zh: "可以在手机上转换长录音吗？" }, a: { en: "Memory and CPU limits depend on the device. If the browser cannot finish, try fewer files per run or start with a short copy to check that the input opens and the output sounds as expected.", zh: "能否完成取决于设备的内存和 CPU。如果浏览器处理失败，可减少每次处理的文件数量，或先用短片段验证输入能否读取、输出是否符合预期。" } },
    ],
  },

  "audio-trim": {
    privacyMode: "local",
    inputFormats: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "opus"],
    outputFormats: ["mp3", "wav", "ogg", "m4a"],
    maxFileSize: "200MB",
    relatedSlugs: ["audio-convert", "audio-merge", "audio-volume", "audio-speed", "video-trim"],
    intro: {
      en: "The ToolConv audio trimmer cuts a precise segment out of a longer clip using a Web Audio API waveform. We decode your file to PCM, render a peak waveform so you can see where speech or music begins and ends, and let you drag two handles to set the in/out points — down to millisecond precision. Only the selected range is re-encoded on export; the rest of the source is never touched.\n\nTrimming is non-destructive: the original file stays intact on disk, and the trimmed region is re-encoded only when you click export. Because everything runs in the browser, you can safely trim confidential voicemails, court recordings, or interview rushes without uploading them anywhere. Fade-in and fade-out are applied automatically to avoid clicks at the cut points.",
      zh: "ToolConv 音频裁剪器基于 Web Audio API 波形图，从长音频中精确截取一段。我们会把文件解码为 PCM 并渲染峰值波形，让你直观看到人声或音乐的起止位置，再拖动两个手柄设定入点与出点，精度可达毫秒级。导出时只会重新编码所选区间，源文件其余部分完全不受影响。\n\n裁剪是非破坏性的：原文件在磁盘上保持原样，只有你点击导出时所选区间才会被重新编码。由于全程在浏览器内完成，可放心裁剪机密语音留言、法庭录音或采访素材，无需上传到任何地方。裁剪点会自动加淡入淡出，避免出现咔哒声。",
    },
    howToSteps: [
      { en: "Upload the audio file you want to trim.", zh: "上传需要裁剪的音频文件。" },
      { en: "Wait a moment for the peak waveform to render.", zh: "稍候片刻，等待峰值波形渲染完成。" },
      { en: "Drag the left and right handles to set the start and end of the segment.", zh: "拖动左右两个手柄，设定片段的起点与终点。" },
      { en: "Fine-tune the timestamps in the numeric fields if you need frame-exact precision.", zh: "如需精确到帧，可在数字输入框里微调时间戳。" },
      { en: "Choose an output format and click Export to download just the trimmed segment.", zh: "选择输出格式，点击导出，仅下载裁剪后的片段。" },
    ],
    useCases: [
      { en: "Cutting a 90-second ringtone out of a full song without re-recording.", zh: "从整首歌中截取 90 秒作为手机铃声，无需重新录制。" },
      { en: "Removing the awkward silence at the start of a podcast interview.", zh: "去掉播客访谈开头那段尴尬的沉默。" },
      { en: "Extracting a single quote from a long interview for a social clip.", zh: "从长访谈中截取一段金句用于社交短视频。" },
      { en: "Trimming a voicemail to just the relevant instruction before forwarding it.", zh: "把语音留言裁剪到只剩关键信息再转发。" },
    ],
    features: [
      { en: "Visual peak waveform rendered from decoded PCM — see speech gaps and quiet sections at a glance.", zh: "由解码 PCM 渲染的峰值波形，可一眼看清语音间隙与静音段。" },
      { en: "Millisecond-precise in/out handles with numeric timestamp override.", zh: "毫秒级精度的入/出手柄，并可用数字时间戳精确覆盖。" },
      { en: "Automatic fade-in/fade-out at cut points to prevent clicks and pops.", zh: "裁剪点自动淡入/淡出，避免咔哒声与爆音。" },
      { en: "Non-destructive — the original file on disk is never modified or overwritten.", zh: "非破坏性，磁盘上的原文件不会被修改或覆盖。" },
    ],
    faq: [
      { q: { en: "Does trimming reduce audio quality?", zh: "裁剪会降低音质吗？" }, a: { en: "Trimming itself only selects a time range. If you export to the same lossless format (e.g. WAV to WAV), quality is preserved; exporting to a lossy format re-encodes once, which is minimal at a high bitrate.", zh: "裁剪本身只是选取时间范围。若导出为同种无损格式（如 WAV 到 WAV），音质不受影响；导出为有损格式会重新编码一次，在高比特率下损失极小。" } },
      { q: { en: "Can I trim to an exact millisecond?", zh: "能精确到毫秒裁剪吗？" }, a: { en: "Yes. The handle snaps to the waveform sample grid, and you can type exact start/end times like 00:01.250 in the timestamp fields for frame-accurate cuts.", zh: "可以。手柄按波形采样网格吸附，你也可在时间戳输入框中输入如 00:01.250 的精确起止时间，实现帧级精确裁剪。" } },
      { q: { en: "Are my recordings uploaded?", zh: "录音会被上传吗？" }, a: { en: "No. The waveform is generated and the cut is computed entirely in your browser through the Web Audio API; sensitive recordings stay on your device.", zh: "不会。波形生成与裁剪计算全部通过 Web Audio API 在浏览器内完成，敏感录音始终留在你的设备上。" } },
      { q: { en: "Why do I hear a click at the cut point?", zh: "为什么裁剪点会有咔哒声？" }, a: { en: "A hard cut can leave a non-zero sample at the boundary, producing an audible click. Our trimmer applies a short automatic fade-in/out (a few milliseconds) at both handles to smooth the discontinuity.", zh: "硬裁剪可能在边界留下非零采样，产生可听咔哒声。本工具会在两端手柄处自动加几毫秒的淡入/淡出，平滑不连续点。" } },
      { q: { en: "Can I trim multiple segments and keep only what's between them?", zh: "能裁出多段并只保留它们之间部分吗？" }, a: { en: "This tool trims a single contiguous range. To remove a middle section, trim the part before and the part after separately, then join them with audio-merge.", zh: "本工具只裁剪单个连续区间。如需删除中间某段，可分别裁出前段与后段，再用 audio-merge 拼接。" } },
      { q: { en: "What formats can I trim?", zh: "支持哪些格式的裁剪？" }, a: { en: "Any format your browser can decode through Web Audio API — MP3, WAV, M4A, AAC, OGG, FLAC and Opus. You can export the trimmed segment in MP3, WAV, OGG or M4A.", zh: "凡是浏览器能通过 Web Audio API 解码的格式均可，包括 MP3、WAV、M4A、AAC、OGG、FLAC、Opus。裁剪片段可导出为 MP3、WAV、OGG 或 M4A。" } },
    ],
  },

  "audio-merge": {
    privacyMode: "local",
    inputFormats: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "opus"],
    outputFormats: ["mp3", "wav", "ogg", "m4a"],
    maxFileSize: "200MB",
    relatedSlugs: ["audio-trim", "audio-convert", "audio-volume", "audio-compress", "video-extract-audio"],
    intro: {
      en: "ToolConv's audio merger concatenates multiple clips into one continuous track using the Web Audio API. Each input is decoded to PCM via AudioContext.decodeAudioData, then the decoded buffers are stitched together inside a single OfflineAudioContext at a shared sample rate, and the combined buffer is re-encoded to your chosen output format. Crossfades can be applied at each join so transitions are smooth rather than click-prone.\n\nBecause the merge happens on raw samples, clips of different formats and sample rates can be mixed in the same job — an MP3 voice intro, a WAV music bed, and an OGG outro all decode to PCM and are resampled to a common rate before stitching. Nothing is uploaded; the entire pipeline runs locally, which makes it suitable for stitching together confidential interview rushes or unreleased demo takes.",
      zh: "ToolConv 音频合并器基于 Web Audio API，把多段音频拼接成一条连续音轨。每路输入会通过 AudioContext.decodeAudioData 解码为 PCM，然后在同一个 OfflineAudioContext 内以统一采样率把解码后的缓冲区首尾相接，最后重新编码为你选定的输出格式。每个接缝处可加交叉淡入淡出，让衔接更平滑、避免咔哒声。\n\n由于合并在原始采样上进行，不同格式与采样率的片段可混在同一任务里——MP3 语音开场、WAV 音乐铺底、OGG 结尾都会先解码为 PCM 再重采样到统一采样率后拼接。全程不上传，整个流水线在本地运行，适合拼接机密采访素材或未发布的样带。",
    },
    howToSteps: [
      { en: "Drop two or more audio files into the dropzone.", zh: "把两段或更多音频文件拖入上传区。" },
      { en: "Drag the list items to reorder them into the sequence you want.", zh: "拖动列表项，把它们排成你想要的顺序。" },
      { en: "Optionally enable a crossfade (0–2 seconds) at each join to smooth the transition.", zh: "可选：在每个接缝处开启交叉淡入淡出（0–2 秒），让过渡更平滑。" },
      { en: "Pick an output format and bitrate for the merged track.", zh: "为合并后的音轨选择输出格式与比特率。" },
      { en: "Click Merge and download the single combined file.", zh: "点击合并，下载合并后的单个文件。" },
    ],
    useCases: [
      { en: "Joining a podcast intro, the main interview, and an outro into one publishable episode.", zh: "把播客开场白、正片访谈与结尾合并成一集可发布的节目。" },
      { en: "Combining separate lecture recordings from two class sessions into one study file.", zh: "把两节课的录音合并成一个复习文件。" },
      { en: "Stitching multi-part voice memos from a phone into a single continuous note.", zh: "把手机里分段的语音备忘拼成一条连续笔记。" },
      { en: "Assembling a demo reel from several short music takes recorded on different days.", zh: "把不同日期录制的多个短音乐片段拼成一条样带。" },
    ],
    features: [
      { en: "Decodes every input to PCM and resamples to a shared sample rate before stitching.", zh: "把每路输入解码为 PCM 并重采样到统一采样率后再拼接。" },
      { en: "Optional crossfade (0–2 s) at each join prevents hard-cut clicks.", zh: "每个接缝可选 0–2 秒交叉淡入淡出，避免硬切咔哒声。" },
      { en: "Mix inputs of different formats and sample rates in the same merge job.", zh: "可在同一次合并中混入不同格式、不同采样率的输入。" },
      { en: "Fully local — no upload, suitable for confidential or unreleased material.", zh: "全本地处理，无上传，适合机密或未发布素材。" },
    ],
    faq: [
      { q: { en: "Are my audio files uploaded to merge them?", zh: "合并时会上传我的音频吗？" }, a: { en: "No. Merging is performed by decoding each file to PCM and stitching the buffers in an OfflineAudioContext inside your browser; nothing is sent to a server.", zh: "不会。合并是把每个文件解码为 PCM，再在浏览器的 OfflineAudioContext 中拼接缓冲区，全程不向服务器发送任何数据。" } },
      { q: { en: "Can I merge files of different formats and sample rates?", zh: "能合并不同格式与采样率的文件吗？" }, a: { en: "Yes. Each input is decoded to PCM and resampled to a common sample rate (the highest among the inputs) before stitching, so an MP3 at 44.1 kHz and a WAV at 48 kHz merge without pitch issues.", zh: "可以。每路输入都会解码为 PCM 并重采样到统一采样率（取输入中的最高值）后再拼接，44.1 kHz 的 MP3 与 48 kHz 的 WAV 合并不会出现音高问题。" } },
      { q: { en: "Why is there a click between two joined clips?", zh: "为什么两段拼接处会有咔哒声？" }, a: { en: "A hard join can leave a sample-level discontinuity. Enable a short crossfade (0.2–0.5 s) at each join and the click disappears; the tool also applies a tiny automatic fade to minimize it.", zh: "硬拼接可能在采样级留下不连续点。在每个接缝处开启 0.2–0.5 秒交叉淡入淡出即可消除咔哒声，工具本身也会加极短的自动淡变以减小该问题。" } },
      { q: { en: "Is there a limit on how many clips I can merge?", zh: "最多能合并多少段？" }, a: { en: "There is no fixed count limit, but the merged PCM must fit in memory — roughly 10 MB per stereo minute at 44.1 kHz/16-bit. A typical laptop can merge 30+ short clips without issue.", zh: "没有固定数量上限，但合并后的 PCM 须能放入内存——44.1 kHz/16 位立体声每分钟约 10 MB，主流笔记本合并 30 段以上短片段没有问题。" } },
      { q: { en: "Can I merge clips into a gapless track for an album?", zh: "能合并成无间隙的专辑音轨吗？" }, a: { en: "Yes. Set the crossfade to 0 seconds and the clips are concatenated sample-exact with no silence inserted between them, producing a true gapless track.", zh: "可以。将交叉淡入淡出设为 0 秒，片段会按采样精确首尾相接，中间不插入任何静音，得到真正的无间隙音轨。" } },
      { q: { en: "Does merging reduce quality?", zh: "合并会损失音质吗？" }, a: { en: "The stitch itself is lossless at the PCM level. Quality loss only comes from the final re-encode: export to WAV for a lossless master, or to MP3/OGG at 192 kbps+ for distribution.", zh: "拼接本身在 PCM 层面是无损的。音质损失只来自最终重新编码：导出 WAV 可得无损母带，导出 MP3/OGG 用 192 kbps 以上即可用于分发。" } },
    ],
  },

  "audio-compress": {
    privacyMode: "local",
    inputFormats: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "opus"],
    outputFormats: ["mp3", "ogg", "m4a", "opus"],
    maxFileSize: "200MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-volume", "audio-merge", "video-compress"],
    intro: {
      en: "ToolConv's audio compressor shrinks audio file size by re-encoding to a lower bitrate using the Web Audio API. A WAV master decoded to PCM is re-encoded to MP3 or Opus at a target bitrate you choose; an already-lossy file is decoded and re-encoded at a lower rate to strip redundant data. Because the decode/encode cycle runs in an OfflineAudioContext, compression is faster than real-time and happens entirely on your device.\n\nYou can pick a target by use case: 320 kbps MP3 for near-transparent music masters, 128 kbps for podcast distribution, 64 kbps mono Opus for voice storage, or a custom bitrate. Mono downmixing is available, which roughly halves the size of stereo speech recordings with no perceptible loss. Nothing is uploaded, so confidential voicemails and interview rushes stay private.",
      zh: "ToolConv 音频压缩器基于 Web Audio API，通过以更低比特率重新编码来减小音频体积。WAV 母带会被解码为 PCM，再按你设定的目标比特率重新编码为 MP3 或 Opus；已有损的文件也会被解码后以更低比特率重编码，剥离冗余数据。由于解码与编码在 OfflineAudioContext 中执行，压缩快于实时速度，且完全在你的设备上完成。\n\n可按用途选择目标：音乐母带用 320 kbps MP3 接近透明听感，播客分发用 128 kbps，语音存储用 64 kbps 单声道 Opus，或自定义比特率。支持单声道下混，对立体声语音录音几乎可减半体积而听感无损。全程不上传，机密语音留言与采访素材保持私密。",
    },
    howToSteps: [
      { en: "Drop one or more audio files into the dropzone.", zh: "把一个或多个音频文件拖入上传区。" },
      { en: "Choose a target — 'Voice' (64 kbps mono), 'Podcast' (128 kbps), 'Music' (192 kbps), or a custom bitrate.", zh: "选择目标——“语音”（64 kbps 单声道）、“播客”（128 kbps）、“音乐”（192 kbps）或自定义比特率。" },
      { en: "Pick the output codec: Opus gives the smallest files, MP3 the widest compatibility.", zh: "选择输出编码：Opus 体积最小，MP3 兼容性最广。" },
      { en: "Enable 'Downmix to mono' for speech to roughly halve the size.", zh: "对语音可开启“下混为单声道”，体积约减半。" },
      { en: "Preview the compressed clip and download it, or export a ZIP for a batch.", zh: "试听压缩后的音频并下载，批量可导出 ZIP。" },
    ],
    useCases: [
      { en: "Trimming a 50 MB WAV interview down to a 5 MB MP3 for email attachment.", zh: "把 50 MB 的 WAV 访谈压缩成 5 MB 的 MP3，便于邮件附件发送。" },
      { en: "Reducing podcast episode size to stay under a hosting platform's storage quota.", zh: "压缩播客单集体积，控制在托管平台的存储配额内。" },
      { en: "Batch-compressing voice memos on a phone backup to free up cloud storage.", zh: "批量压缩手机备份里的语音备忘，腾出云存储空间。" },
      { en: "Converting a FLAC album to 192 kbps Opus for a portable player with limited space.", zh: "把 FLAC 专辑转为 192 kbps Opus，放进空间有限的便携播放器。" },
    ],
    features: [
      { en: "Bitrate-driven re-encode via OfflineAudioContext — faster than real-time on most laptops.", zh: "基于 OfflineAudioContext 的比特率重编码，多数笔记本上快于实时。" },
      { en: "Preset profiles for voice, podcast and music, plus a custom bitrate field.", zh: "内置语音、播客、音乐预设，另支持自定义比特率。" },
      { en: "Optional mono downmix that roughly halves stereo speech with no perceptible loss.", zh: "可选单声道下混，立体声语音几乎听感无损而体积减半。" },
      { en: "Opus output for the smallest size at a given quality; MP3 for maximum compatibility.", zh: "Opus 输出同等音质下体积最小，MP3 输出兼容性最佳。" },
    ],
    faq: [
      { q: { en: "Are my audio files uploaded for compression?", zh: "压缩时会上传我的音频吗？" }, a: { en: "No. Compression decodes and re-encodes your audio locally through the Web Audio API; files never leave your browser, which keeps voice memos and interview recordings private.", zh: "不会。压缩通过 Web Audio API 在本地解码并重新编码，文件从不离开浏览器，语音备忘与采访录音保持私密。" } },
      { q: { en: "How much smaller will my file get?", zh: "文件能缩小多少？" }, a: { en: "A 1411 kbps stereo WAV compressed to 128 kbps MP3 shrinks by about 11×; the same file as 64 kbps mono Opus shrinks by roughly 22×. Speech tolerates far lower bitrates than music.", zh: "1411 kbps 立体声 WAV 压缩为 128 kbps MP3 约缩小 11 倍；同为 64 kbps 单声道 Opus 约缩小 22 倍。语音能承受比音乐低得多的比特率。" } },
      { q: { en: "Will I hear a quality drop?", zh: "会听出音质下降吗？" }, a: { en: "For stereo music, 192 kbps MP3 or 128 kbps Opus is transparent to most listeners. Below 96 kbps MP3 you may notice a loss of high-frequency 'air' and stereo width; switch to Opus for better quality at low bitrates.", zh: "立体声音乐在 192 kbps MP3 或 128 kbps Opus 下多数人听不出差别。低于 96 kbps 的 MP3 可能丢失高频“空气感”与立体声宽度，低比特率建议改用 Opus。" } },
      { q: { en: "Should I downmix speech to mono?", zh: "语音该下混为单声道吗？" }, a: { en: "Yes for voice — speech has no stereo image to lose, and mono at half the bitrate sounds identical while halving the file size. Keep stereo for music and ambient recordings.", zh: "语音建议下混——人声本就无需立体声成像，单声道在减半比特率下听感相同且体积减半。音乐与环境录音请保留立体声。" } },
      { q: { en: "Can I compress an already-compressed MP3?", zh: "能对已压缩的 MP3 再压缩吗？" }, a: { en: "Technically yes, but re-encoding a lossy file a second time compounds quality loss (generation loss). For best results start from a lossless WAV or FLAC master whenever possible.", zh: "技术上可以，但对有损文件二次编码会累积损失（代际损失）。如有可能，请从无损 WAV 或 FLAC 母带开始压缩。" } },
      { q: { en: "Which codec gives the smallest file?", zh: "哪种编码体积最小？" }, a: { en: "Opus consistently produces the smallest files at a given perceptual quality — at 64 kbps it often beats 128 kbps MP3. Use Opus when your target player supports it; fall back to MP3 for older hardware.", zh: "Opus 在同等听感下体积最小——64 kbps Opus 通常优于 128 kbps MP3。目标播放器支持 Opus 时优先使用，老旧硬件再退回 MP3。" } },
    ],
  },

  "audio-volume": {
    privacyMode: "local",
    inputFormats: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "opus"],
    outputFormats: ["mp3", "wav", "ogg", "m4a"],
    maxFileSize: "200MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-merge", "audio-compress", "video-volume"],
    intro: {
      en: "ToolConv's audio volume booster changes the loudness of a clip by applying a linear gain to the decoded PCM samples via the Web Audio API. A GainNode in an OfflineAudioContext multiplies every sample by the factor you set, so the change is sample-accurate and applies uniformly across the whole track — unlike a player's volume slider, the gain is baked into the exported file.\n\nBeyond a simple multiply, the tool can normalize a clip to a target peak level (e.g. -1 dBFS) so quiet recordings reach a comfortable listening level, and it applies optional soft limiting to prevent clipping when you boost above 0 dB. Everything runs locally; recordings of confidential calls or voicemails never leave your device.",
      zh: "ToolConv 音频音量工具基于 Web Audio API，对解码后的 PCM 采样施加线性增益来改变响度。OfflineAudioContext 中的 GainNode 会把你设定的系数乘到每个采样上，因此调整是采样级精确且对整条音轨均匀生效——与播放器的音量滑块不同，增益会被烘焙进导出文件。\n\n除了简单乘法，工具还能把片段归一化到目标峰值电平（如 -1 dBFS），让低音量录音达到舒适的听感；在增益超过 0 dB 时还可选软限制，防止削波失真。全程在本地运行，机密通话或语音留言录音不会离开你的设备。",
    },
    howToSteps: [
      { en: "Upload the audio file you want to make louder or quieter.", zh: "上传需要调大或调小音量的音频文件。" },
      { en: "Enter a gain in dB (e.g. +6 dB to double loudness, -10 dB to attenuate), or use the slider.", zh: "输入以 dB 为单位的增益（如 +6 dB 使响度翻倍、-10 dB 衰减），或直接拖动滑块。" },
      { en: "Optionally click 'Normalize to -1 dB' to peak-normalize the whole clip in one step.", zh: "可选：点击“归一化到 -1 dB”，一键对整条片段做峰值归一化。" },
      { en: "Enable 'Soft limit' if boosting above 0 dB to prevent harsh clipping distortion.", zh: "如增益超过 0 dB，可开启“软限制”避免刺耳的削波失真。" },
      { en: "Preview the result and export to your chosen format.", zh: "试听效果并导出为所选格式。" },
    ],
    useCases: [
      { en: "Boosting a quiet voice memo recorded far from the mic so it's audible on speakers.", zh: "把离麦克风较远录制的低音量语音备忘调大，便于外放收听。" },
      { en: "Normalizing a batch of podcast episodes to a consistent -1 dB peak before publishing.", zh: "把一批播客单集归一化到统一的 -1 dB 峰值后再发布。" },
      { en: "Lowering an overly loud music bed so a voiceover sits on top clearly.", zh: "把过响的音乐铺底降低，让人声旁白清晰可辨。" },
      { en: "Matching the loudness of two clips before merging them with audio-merge.", zh: "在用 audio-merge 合并前，先把两段片段的响度匹配一致。" },
    ],
    features: [
      { en: "Linear gain via GainNode in an OfflineAudioContext — sample-accurate, baked into the export.", zh: "通过 OfflineAudioContext 中的 GainNode 施加线性增益，采样级精确并烘焙进导出文件。" },
      { en: "One-click peak normalization to a target dBFS (default -1 dB) for consistent loudness.", zh: "一键峰值归一化到目标 dBFS（默认 -1 dB），响度统一。" },
      { en: "Optional soft limiter prevents clipping when boosting above 0 dB.", zh: "可选软限制器，增益超过 0 dB 时防止削波。" },
      { en: "Fully local processing — sensitive call recordings stay on your device.", zh: "全本地处理，敏感通话录音不离开设备。" },
    ],
    faq: [
      { q: { en: "Are my audio files uploaded to change their volume?", zh: "调整音量会上传我的音频吗？" }, a: { en: "No. Volume change is applied by a GainNode inside an OfflineAudioContext in your browser; the PCM is processed and re-encoded locally, with nothing uploaded.", zh: "不会。音量调整由浏览器内 OfflineAudioContext 中的 GainNode 完成，PCM 在本地处理并重新编码，无任何上传。" } },
      { q: { en: "What does '+6 dB' actually do?", zh: "“+6 dB”到底是什么效果？" }, a: { en: "Every +6 dB roughly doubles the perceived loudness and multiplies the sample amplitude by 2. +20 dB multiplies amplitude by 10. Note that boosting above 0 dBFS will clip unless soft limiting is on.", zh: "每 +6 dB 约使听感响度翻倍，并把采样幅度乘以 2；+20 dB 则把幅度乘以 10。注意超过 0 dBFS 会削波，除非开启软限制。" } },
      { q: { en: "Why does my boosted audio sound distorted?", zh: "为什么调大后声音失真？" }, a: { en: "You pushed the peaks above 0 dBFS, which clips them to a harsh square wave. Turn on 'Soft limit', or normalize to -1 dB first so there is headroom before you apply extra gain.", zh: "你把峰值推过了 0 dBFS，被削成刺耳的方波。请开启“软限制”，或先归一化到 -1 dB 留出余量，再施加额外增益。" } },
      { q: { en: "Will this make my video's audio louder too?", zh: "这能让视频里的声音变大吗？" }, a: { en: "This tool operates on audio files only. For video, use video-volume, which applies the same Web Audio gain to the audio track and remuxes it back into the video — also locally.", zh: "本工具只处理音频文件。视频请用 video-volume，它会对音轨施加同样的 Web Audio 增益并重新封装回视频，同样在本地完成。" } },
      { q: { en: "Does normalization make all my clips equally loud?", zh: "归一化能让所有片段一样响吗？" }, a: { en: "Peak normalization only equalizes the loudest sample; perceived loudness can still differ because of dynamic range. For true loudness matching across many clips, normalize each to -1 dB peak and then apply a small additional gain to the quieter ones by ear.", zh: "峰值归一化只让最大采样一致；因动态范围不同，听感响度可能仍有差异。要真正匹配多段响度，可先各自归一化到 -1 dB，再凭听觉对较安静的片段小幅加增益。" } },
      { q: { en: "Is there a quality loss from changing volume?", zh: "调音量会损失音质吗？" }, a: { en: "The gain itself is lossless at the PCM level. Quality loss only comes from the final re-encode: export to WAV for a lossless result, or to MP3/OGG at a high bitrate for distribution.", zh: "增益本身在 PCM 层面是无损的。音质损失只来自最终重新编码：导出 WAV 可无损，导出高比特率 MP3/OGG 可用于分发。" } },
    ],
  },

  "audio-speed": {
    privacyMode: "local",
    inputFormats: ["mp3", "wav", "m4a", "aac", "ogg", "flac", "opus"],
    outputFormats: ["mp3", "wav", "ogg", "m4a"],
    maxFileSize: "200MB",
    relatedSlugs: ["audio-trim", "audio-convert", "audio-volume", "audio-merge", "video-speed"],
    intro: {
      en: "ToolConv's audio speed changer resamples the playback rate of a clip using the Web Audio API. By rendering the decoded PCM through an OfflineAudioContext at a different playbackRate, the tool speeds up or slows down the audio and re-encodes the result. You can choose whether to keep the original pitch (time-stretch) or let it shift along with the speed — useful for vinyl-style tape-stop effects or for transcribing speech at 0.75×.\n\nBecause the resample runs on raw PCM in the browser, no file is uploaded; long lecture recordings, sensitive interviews, and audiobook drafts stay local. Speed range is 0.25× to 4×, and a 'preserve pitch' toggle switches between a true resample (pitch shifts with speed) and a time-stretch that keeps the original musical key.",
      zh: "ToolConv 音频变速器基于 Web Audio API，改变片段的播放速率。工具会以不同的 playbackRate 在 OfflineAudioContext 中渲染解码后的 PCM，从而加速或减速音频并重新编码。你可以选择是否保持原音高（时间拉伸），或让音高随速度一起变化——后者适合做黑胶磁带制动的特殊效果，或把语音放慢到 0.75× 便于转写。\n\n由于重采样在浏览器内对原始 PCM 进行，文件不上传；长讲座录音、敏感访谈、有声书草稿都留在本地。速度范围为 0.25× 到 4×，“保持音高”开关可在真实重采样（音高随速度变化）与保持原调的时间拉伸之间切换。",
    },
    howToSteps: [
      { en: "Upload the audio file you want to speed up or slow down.", zh: "上传需要变速的音频文件。" },
      { en: "Set a speed factor between 0.25× and 4× (0.75× for easier transcription, 1.5× for faster listening).", zh: "设定 0.25× 到 4× 之间的速度倍数（0.75× 便于转写，1.5× 便于快速收听）。" },
      { en: "Toggle 'Preserve pitch' on to keep the musical key, off for a tape/vinyl pitch-shift effect.", zh: "开启“保持音高”可保留原调，关闭则得到磁带/黑胶式的音高变化效果。" },
      { en: "Preview the result; the new duration is shown live.", zh: "试听效果，新时长实时显示。" },
      { en: "Export to your chosen format — the speed change is baked into the file.", zh: "导出为所选格式，变速效果烘焙进文件。" },
    ],
    useCases: [
      { en: "Slowing a lecture to 0.75× for clearer transcription of dense technical content.", zh: "把讲座放慢到 0.75×，便于转写密集的技术内容。" },
      { en: "Speeding a 60-minute podcast to 1.5× to review it in 40 minutes.", zh: "把 60 分钟的播客加速到 1.5×，40 分钟听完。" },
      { en: "Creating a tape-stop / vinyl slow-down effect at the end of a music track.", zh: "在音乐结尾做磁带制动/黑胶减速效果。" },
      { en: "Shortening a long voice memo to fit a presentation slot without re-recording.", zh: "把长语音备忘缩短以适配演讲时段，无需重新录制。" },
    ],
    features: [
      { en: "Speed range 0.25× to 4× via OfflineAudioContext playbackRate resampling.", zh: "通过 OfflineAudioContext playbackRate 重采样，速度范围 0.25× 到 4×。" },
      { en: "Toggle between pitch-preserving time-stretch and natural pitch-shift resample.", zh: "可在保音高的时间拉伸与自然音高变化的重采样之间切换。" },
      { en: "Live duration readout shows the new clip length before you export.", zh: "实时显示新时长，导出前即可看到结果片段长度。" },
      { en: "Fully local — long interviews and lecture recordings never leave your device.", zh: "全本地处理，长访谈与讲座录音不离开设备。" },
    ],
    faq: [
      { q: { en: "Are my audio files uploaded to change their speed?", zh: "变速会上传我的音频吗？" }, a: { en: "No. Speed change resamples the decoded PCM in an OfflineAudioContext inside your browser; the file is processed and re-encoded locally with no upload.", zh: "不会。变速在浏览器内的 OfflineAudioContext 中对解码 PCM 重采样，文件在本地处理与重新编码，无上传。" } },
      { q: { en: "What's the difference between 'preserve pitch' on and off?", zh: "“保持音高”开与关有什么区别？" }, a: { en: "Off = true resample: speed and pitch shift together (a 1.5× clip goes up a fifth, like a faster tape). On = time-stretch: speed changes but the musical key stays the same, ideal for speech and music you want to keep recognizable.", zh: "关闭=真实重采样：速度与音高一起变化（1.5× 升高一个五度，类似加快磁带）。开启=时间拉伸：速度改变但原调不变，适合需要保持可辨识度的语音与音乐。" } },
      { q: { en: "Does speeding up audio reduce quality?", zh: "加速会降低音质吗？" }, a: { en: "Time-stretching (pitch preserved) can introduce slight artifacts at extreme ratios above 2×. True resample (pitch shifts) is cleaner but changes the key. Export at a high bitrate to avoid compounding lossy artifacts.", zh: "保音高的时间拉伸在超过 2× 的极端倍率下可能略有瑕疵；真实重采样更干净但会改变音调。请用高比特率导出，避免有损瑕疵累积。" } },
      { q: { en: "Can I slow speech down without making it sound deep?", zh: "能把语音放慢又不变得低沉吗？" }, a: { en: "Yes. Keep 'Preserve pitch' turned on — the speech slows down but the voice stays at its original pitch, which is exactly how transcription tools make dense audio clearer.", zh: "可以。保持“保持音高”开启，语音会放慢但音高不变，这正是转写工具让密集语音更清晰的方式。" } },
      { q: { en: "What speed is best for transcribing interviews?", zh: "转写访谈用多少速度最好？" }, a: { en: "0.75× with pitch preserved is the sweet spot for most speakers; drop to 0.5× only for very fast or heavily accented passages, since slower speeds start to sound unnatural.", zh: "保音高下 0.75× 适合多数讲话者；只有在语速极快或口音很重时才降到 0.5×，再慢会显得不自然。" } },
      { q: { en: "Is there a limit on the speed factor?", zh: "速度倍数有限制吗？" }, a: { en: "The tool allows 0.25× to 4×. Beyond that range artifacts become obvious and the result is rarely useful; for more extreme effects, combine with audio-trim to isolate a short section first.", zh: "工具允许 0.25× 到 4×。超出该范围瑕疵会很明显且结果通常无用；如需更极端效果，可先用 audio-trim 截取短片段再处理。" } },
    ],
  },

  "audio-extract": {
    privacyMode: "local",
    inputFormats: ["mp4", "mov", "webm", "mkv", "avi", "m4v", "mp3", "wav", "m4a", "aac", "ogg"],
    outputFormats: ["mp3", "wav", "ogg", "m4a"],
    maxFileSize: "500MB",
    relatedSlugs: ["audio-convert", "audio-trim", "audio-merge", "audio-compress", "video-extract-audio"],
    intro: {
      en: "ToolConv's audio extractor pulls the sound track out of a video file and saves it as a standalone audio file, entirely in your browser. The video is loaded into a <video> element, its audio track is decoded via the Web Audio API, and the decoded PCM is re-encoded to MP3, WAV, OGG or M4A — no upload, no server-side ffmpeg. It also accepts audio-only inputs, so you can use it as a quick format converter for existing audio.\n\nThis is the tool to reach for when you need the audio from a recorded meeting, a lecture capture, a screen recording, or a music video. You can optionally trim the extracted audio to a specific time range in the same step, so you get just the segment you care about. Because the whole pipeline is local, confidential meeting recordings and unreleased video footage stay on your machine.",
      zh: "ToolConv 音频提取器在浏览器内从视频文件中抽取音轨，保存为独立的音频文件。视频会被加载进 <video> 元素，其音轨通过 Web Audio API 解码，解码后的 PCM 再重新编码为 MP3、WAV、OGG 或 M4A——无上传、无服务器端 ffmpeg。它也接受纯音频输入，因此也可作为现有音频的快速格式转换器。\n\n当你需要从录制的会议、讲座录像、屏幕录制或 MV 中取出音频时，就该用这个工具。你还可以在同一步骤内把提取出的音频裁剪到指定时间范围，只拿到关心的那一段。由于整个流水线都在本地，机密会议录像与未发布的视频素材都会留在你的机器上。",
    },
    howToSteps: [
      { en: "Drop a video file (MP4, MOV, WebM, MKV, AVI…) or an audio file into the dropzone.", zh: "把视频文件（MP4、MOV、WebM、MKV、AVI……）或音频文件拖入上传区。" },
      { en: "Choose the output audio format — MP3 for compatibility, WAV for lossless, OGG/Opus for small size.", zh: "选择输出音频格式——MP3 重兼容、WAV 无损、OGG/Opus 体积小。" },
      { en: "Optionally set a start and end time to extract only a segment instead of the whole track.", zh: "可选：设定起止时间，只提取某一段而非整条音轨。" },
      { en: "Click Extract; the audio is decoded from the video locally and re-encoded in-browser.", zh: "点击提取，音频在本地从视频中解码并由浏览器重新编码。" },
      { en: "Preview and download the extracted audio file.", zh: "试听并下载提取出的音频文件。" },
    ],
    useCases: [
      { en: "Pulling the audio out of a recorded Zoom meeting to listen on a phone without video.", zh: "从录制的 Zoom 会议中取出音频，在手机上不带视频收听。" },
      { en: "Extracting a song from a music video to add to a personal playlist.", zh: "从 MV 中提取歌曲，加入个人播放列表。" },
      { en: "Saving a lecture capture's audio for offline transcription.", zh: "把讲座录像的音频存下来，用于离线转写。" },
      { en: "Grabbing just the 2-minute Q&A segment from a 90-minute webinar recording.", zh: "从 90 分钟的网研录像中只截取 2 分钟的问答片段。" },
    ],
    features: [
      { en: "Decodes video audio tracks via the Web Audio API — no ffmpeg, no server upload.", zh: "通过 Web Audio API 解码视频音轨，无需 ffmpeg，无服务器上传。" },
      { en: "Optional in-place trim: extract only a start-to-end segment instead of the full track.", zh: "支持就地裁剪：只提取起止范围内的片段，而非整条音轨。" },
      { en: "Accepts both video and audio inputs, doubling as a quick audio format converter.", zh: "同时接受视频与音频输入，兼作快速音频格式转换器。" },
      { en: "Confidential meeting and screen recordings stay on your device throughout.", zh: "机密会议与屏幕录制全程留在你的设备上。" },
    ],
    faq: [
      { q: { en: "Are my videos uploaded to extract audio?", zh: "提取音频会上传我的视频吗？" }, a: { en: "No. The video is loaded into a local <video> element and its audio track is decoded through the Web Audio API in your browser; nothing is uploaded to a server.", zh: "不会。视频被加载到本地 <video> 元素，其音轨通过浏览器内的 Web Audio API 解码，全程不上传到服务器。" } },
      { q: { en: "Which video formats are supported?", zh: "支持哪些视频格式？" }, a: { en: "Any container your browser can play — typically MP4, MOV, WebM, M4V, and often MKV/AVI depending on the codecs installed. If the video plays in your browser, its audio can be extracted.", zh: "凡是浏览器能播放的容器均可——通常包括 MP4、MOV、WebM、M4V，MKV/AVI 视已装编码器而定。只要视频能在浏览器播放，其音频就能提取。" } },
      { q: { en: "Can I extract just a part of the audio?", zh: "能只提取部分音频吗？" }, a: { en: "Yes. Set a start and end time in the fields provided and only that segment is decoded and exported, which is faster than extracting the whole track and trimming afterward.", zh: "可以。在提供的时间输入框中设定起止时间，只有该片段会被解码与导出，比先提取整条再裁剪更快。" } },
      { q: { en: "Why is the extracted file smaller than the original video?", zh: "为什么提取出的文件比原视频小？" }, a: { en: "A video file carries both video and audio streams; extracting keeps only the audio stream, which is usually a small fraction of the total size — a 500 MB MP4 often yields a 5–10 MB MP3.", zh: "视频文件同时包含视频流与音频流，提取只保留音频流，通常只占总体积的一小部分——500 MB 的 MP4 通常只得到 5–10 MB 的 MP3。" } },
      { q: { en: "Is the extracted audio lossless?", zh: "提取的音频是无损的吗？" }, a: { en: "The extraction decodes the audio to PCM losslessly, but the final export re-encodes it. Choose WAV for a lossless copy, or MP3/OGG at 192 kbps+ for a much smaller file with near-transparent quality.", zh: "提取时音频被无损解码为 PCM，但最终导出会重新编码。选 WAV 可得无损副本，选 192 kbps 以上的 MP3/OGG 体积小且听感接近透明。" } },
      { q: { en: "Can I extract audio from a DRM-protected video?", zh: "能从带 DRM 的视频里提取音频吗？" }, a: { en: "No. Browsers block Web Audio API access to DRM-encrypted streams, so protected content from streaming services cannot be decoded. The tool works only on video files you legitimately own and can play unencrypted.", zh: "不能。浏览器会阻止 Web Audio API 访问 DRM 加密流，因此流媒体的受保护内容无法解码。本工具仅适用于你合法拥有且可无加密播放的视频文件。" } },
    ],
  },
};
