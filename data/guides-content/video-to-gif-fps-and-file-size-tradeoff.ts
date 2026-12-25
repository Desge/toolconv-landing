// 指南正文：Video to GIF: FPS, Resolution, and File Size Tradeoffs
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "video-to-gif-fps-and-file-size-tradeoff",
  title: "Video to GIF: FPS, Resolution, and File Size Tradeoffs",
  navLabel: "Video to GIF FPS & Size",
  description:
    "Understand why GIF files grow so fast, compare resolution and FPS combinations against realistic Slack, GitHub, and Docs limits, and trim or dither a clip to stay under 5 MB.",
  cluster: "media",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 8,
  targetTools: ["/convert/video-to-gif/"],
  blocks: [
    {
      type: "p",
      text: "A five-second screen recording can turn into a 12 MB GIF if you pick the wrong resolution or frame rate. GIF is an old format with serious size limits, so converting video to GIF is a balancing act between clarity and compatibility. Knowing how GIF stores frames and which two settings drive file size lets you hit Slack's, GitHub's, or a document's limits on the first try.",
    },
    {
      type: "p",
      text: "This guide explains why GIF files explode in size, shows representative output sizes across resolution and FPS combinations, and gives trimming and dithering tips to keep a clip under 5 MB. You can test settings for real files with the browser-local [Video to GIF](/convert/video-to-gif/) converter, which runs the conversion on your device without uploading the video.",
    },
    { type: "h2", text: "Why GIF files explode in size" },
    {
      type: "p",
      text: "GIF stores each animation frame independently. Unlike an MP4 or WebM video that uses inter-frame prediction to record what changed since the previous frame, GIF is essentially a flipbook of full images. Every frame is an indexed bitmap with at most 256 colors. That means the file size is roughly frames x width x height x compression ratio, so doubling FPS doubles the number of frames and roughly doubles the file size; doubling width and height makes each frame four times larger.",
    },
    {
      type: "p",
      text: "The 256-color palette introduces another trade-off. Photographic gradients and skin tones band badly unless the encoder dithers, but dithering adds noise that compresses poorly and inflates file size. A 256-color limit works well for flat UI captures, diagrams, and text; it is mediocre for full-color footage. That is why a crisp screen recording can look clean at low FPS while a movie clip looks blotchy even at a larger size.",
    },
    {
      type: "code",
      language: "text",
      caption: "What drives GIF size (approximate proportionality)",
      code: `GIF file size ~ frames * (width * height) * palette compressibility

frames   = duration_seconds * fps
area     = width * height

Examples: 5 s clip
  reducing 30 fps -> 15 fps : about 50% fewer frames
  reducing 1280x720 -> 640x360 : about 75% fewer pixels
  both together : roughly 1/8 the raw frame data
  dithering ON : larger file, smoother color gradients
  dithering OFF : smaller file, more visible banding`,
    },
    {
      type: "table",
      caption: "Why GIF is inefficient compared with video codecs",
      head: ["Aspect", "GIF", "MP4 / WebM (H.264/VP9/AV1)"],
      rows: [
        ["Frame storage", "Full independent indexed frames", "Inter-frame prediction; only changes encoded"],
        ["Color depth", "8-bit indexed, max 256 colors per frame", "24-bit color or higher"],
        ["Alpha transparency", "1-bit binary transparency, jagged edges", "8-bit alpha; smooth edges"],
        ["Audio", "None", "Supported"],
        ["Browser support", "Universal, autoplay in any context", "Universal in modern browsers; autoplay may need muted"],
        ["Typical size for a 5 s UI clip", "1-8 MB depending on settings", "100-600 KB at similar visual quality"],
        ["When to use", "Short loops in chat, docs, README, email", "Longer clips, audio, high-quality demos"],
      ],
    },
    { type: "h2", text: "Parameter benchmark: resolution x FPS vs output MB" },
    {
      type: "p",
      text: "The table below sums up representative exports from a 6-second screen recording (UI with motion and some text) and a 6-second camera-style clip, using a palette-based browser converter. Exact results vary with content motion, color complexity, and encoder settings, but the relative pattern is stable and useful for planning.",
    },
    {
      type: "table",
      caption: "Representative GIF output size for a 6-second clip (results vary with content, palette, and dithering)",
      head: ["Resolution", "FPS", "UI screen recording", "Camera-style clip", "Best destination"],
      rows: [
        ["640 x 360", "10 fps", "0.6-1.2 MB", "1.5-2.8 MB", "Slack/chat; small inline docs; tight email limits"],
        ["640 x 360", "15 fps", "0.9-1.8 MB", "2.3-4.2 MB", "GitHub README, Notion, Confluence; good motion"],
        ["640 x 360", "24 fps", "1.4-2.8 MB", "3.6-6.8 MB", "Rarely necessary; smooth UI scroll demos"],
        ["800 x 450", "10 fps", "0.9-1.8 MB", "2.4-4.5 MB", "Docs with a slightly wider frame"],
        ["800 x 450", "15 fps", "1.4-2.8 MB", "3.7-6.9 MB", "Under 5 MB possible for short UI clips"],
        ["800 x 450", "24 fps", "2.2-4.4 MB", "5.8-11 MB", "Usually too large for 5 MB limits"],
        ["1280 x 720", "10 fps", "2.3-4.5 MB", "6.0-11 MB", "Only very short or flat-color clips under 5 MB"],
        ["1280 x 720", "15 fps", "3.5-6.8 MB", "9.0-16 MB", "Too large for typical chat/doc caps; trim or downscale"],
        ["1280 x 720", "24 fps", "5.5-11 MB", "14-26 MB", "Use MP4/WebM instead"],
      ],
    },
    {
      type: "p",
      text: "For a 5 MB upload limit, the reliable zone is 640 x 360 at 15 fps or 800 x 450 at 10-12 fps for UI clips. If the clip is camera footage with lots of texture, drop to 480-560 px wide or shorten the duration. Common destination limits are roughly 5-10 MB for Slack uploads depending on workspace settings, under 5-10 MB for GitHub README assets where a smaller file also loads faster, and flexible but slow-loading in Google Docs where an animated GIF above 5 MB is painful on mobile.",
    },
    { type: "h2", text: "Trimming and palette dithering tips to stay under 5 MB" },
    {
      type: "p",
      text: "Scaling and frame rate are not the only levers. Trim dead time at the start and end, cut to a loopable moment, and crop away unused screen space. Many clips are twice as long as the useful action; halving duration halves file size with no visible loss. If the source video is 60 fps, 15 fps is usually plenty for UI motion, and 10 fps is acceptable for simple step-by-step loops.",
    },
    {
      type: "ul",
      items: [
        "Trim to the shortest segment that tells the story; aim for 3-6 seconds. A clean loop that repeats seamlessly feels longer than a 12-second clip.",
        "Crop or downscale before conversion rather than after. Cropping sidebars and empty margins saves bytes and makes the action easier to see.",
        "Prefer 10-15 fps over 24 fps unless you specifically need smooth fast motion. 10 fps saves about one third versus 15 fps.",
        "Keep dithering moderate. Off gives the smallest file but can band on gradients; on gives smoother color but increases size. Test both for camera footage.",
        "Set the width to the actual display size. A 720-wide GIF shown in a 480 px chat column is wasted pixels.",
        "If the result still exceeds the limit, cut resolution by about 20% and re-check; avoid repeatedly re-encoding an already encoded GIF.",
        "Consider MP4 or WebM for anything longer than 10 seconds or containing audio; GIF is the right tool only when inline autoplay without a video player is required.",
      ],
    },
    {
      type: "table",
      caption: "Troubleshooting: GIF conversion results and fixes",
      head: ["Symptom", "Likely cause", "Exact fix"],
      rows: [
        ["GIF is 8-15 MB after choosing 15 fps", "Source resolution or duration too large", "Trim to 4-5 s, downscale to 640 px or less, drop to 10 fps"],
        ["Colors look blotchy or banded", "Dithering too low or 256-color limit on smooth gradients", "Enable palette dithering, reduce camera color complexity, or use WebM/MP4"],
        ["Motion looks choppy", "FPS too low for the action", "Raise FPS to 15 for screen motion; shorten duration instead of using 24 fps"],
        ["Text in the GIF is unreadable", "Resolution too low or source text too small", "Crop to the text area and use a larger relative size; keep fps low"],
        ["GIF loops with a visible jump", "Clip cut in the middle of motion", "Trim to a natural loop point; match first and last frames"],
        ["Upload still rejected at 4.8 MB", "Platform applies extra encoding or a stricter per-workspace limit", "Target 3-4 MB for headroom; downscale one step and re-export"],
      ],
    },
    { type: "h2", text: "Step-by-step: convert a video to a GIF under 5 MB" },
    {
      type: "ol",
      items: [
        "Identify the destination and its limit: Slack, GitHub README, documentation, or email. Set a working target about 20% below the hard limit.",
        "Trim the source video to the shortest useful segment with a simple trimmer if available. For screen recordings, cut pauses and loading waits.",
        "Open [Video to GIF](/convert/video-to-gif/) in your browser. The converter uses WebAssembly locally, so the video does not need to be uploaded to a server.",
        "Choose a starting width of 640 px (or 800 px for fine UI detail) and 15 fps (or 10 fps for simple motion).",
        "Select a short test range first and preview the result. Check file size, motion smoothness, and legibility of any text.",
        "Adjust one variable at a time: lower FPS before lowering resolution when motion is the issue; lower resolution before lowering FPS when text is the issue.",
        "Export the final GIF, confirm the file size on disk, and test it in the actual destination (drag into a Slack draft, preview a README, or open in Docs).",
      ],
    },
    {
      type: "callout",
      text: "GIFs are converted to shared images and cannot be easily edited later. Keep the source video or project file so you can re-export a different resolution without re-converting a lossy GIF.",
    },
    {
      type: "p",
      text: "The fastest way to a small GIF is to shorten the clip first, lower FPS to 10-15, then reduce resolution until the file fits comfortably under 5 MB. Use [Video to GIF](/convert/video-to-gif/) locally to try combinations quickly without uploading your source footage, and reserve MP4 or WebM for longer or audio-bearing clips where GIF's independent frames make the file impractical.",
    },
  ],
};
