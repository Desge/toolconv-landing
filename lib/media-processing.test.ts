import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import {
  atempoFilter,
  buildMediaCommand,
  formatMediaTime,
  isMigratedAudioTool,
  isMigratedMediaTool,
  isMigratedVideoTool,
  parseMediaTimeSeconds,
  validateMediaTimeRange,
} from "./media-processing";

const hasFfmpeg = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0
  && spawnSync("ffprobe", ["-version"], { stdio: "ignore" }).status === 0;

function runFfmpeg(args: string[], cwd: string): void {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

function probeFormat(filename: string, cwd: string): string {
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=format_name", "-of", "default=nk=1:nw=1", filename], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

test("media slug guards recognize migrated audio and video tools", () => {
  assert.equal(isMigratedAudioTool("audio-convert"), true);
  assert.equal(isMigratedAudioTool("audio-trim"), true);
  assert.equal(isMigratedAudioTool("audio-extract"), true);
  assert.equal(isMigratedVideoTool("video-convert"), true);
  assert.equal(isMigratedVideoTool("video-to-gif"), true);
  assert.equal(isMigratedVideoTool("video-subtitles"), true);
  assert.equal(isMigratedMediaTool("video-compress"), true);
  assert.equal(isMigratedMediaTool("merge-pdf"), false);
});

test("buildMediaCommand creates audio conversion and merge plans", () => {
  const convert = buildMediaCommand("audio-convert", ["input.wav"], { audioFormat: "mp3", bitrate: "128k" });
  assert.deepEqual(convert.args, ["-i", "input.wav", "-vn", "-c:a", "libmp3lame", "-b:a", "128k", "output.mp3"]);
  assert.equal(convert.outputMime, "audio/mpeg");

  const merge = buildMediaCommand("audio-merge", ["a.mp3", "b.mp3"], { audioFormat: "mp3" });
  assert.deepEqual(merge.args.slice(0, 4), ["-i", "a.mp3", "-i", "b.mp3"]);
  assert.ok(merge.args.includes("[0:a][1:a]concat=n=2:v=0:a=1[outa]"));
  assert.equal(merge.outputExtension, "mp3");
});

test("buildMediaCommand creates video compression, gif, and subtitle plans", () => {
  const compress = buildMediaCommand("video-compress", ["input.mov"], { crf: 32, downscale: true });
  assert.ok(compress.args.includes("-crf"));
  assert.ok(compress.args.includes("32"));
  assert.ok(compress.args.includes("scale='min(720,iw)':-2"));
  assert.equal(compress.outputMime, "video/mp4");

  const gif = buildMediaCommand("video-to-gif", ["clip.mp4"], { fps: 12, gifWidth: 480 });
  assert.deepEqual(gif.args, ["-i", "clip.mp4", "-vf", "fps=12,scale=480:-1:flags=lanczos", "-loop", "0", "output.gif"]);
  assert.equal(gif.outputMime, "image/gif");

  const subtitles = buildMediaCommand("video-subtitles", ["clip.mp4", "captions.srt"]);
  assert.ok(subtitles.args.includes("subtitles=captions.srt"));
});

test("buildMediaCommand maps migrated media tools to expected download formats", () => {
  const cases = [
    ["audio-convert", ["input.wav"], { audioFormat: "mp3" }, "mp3", "audio/mpeg"],
    ["audio-trim", ["input.wav"], { audioFormat: "wav" }, "wav", "audio/wav"],
    ["audio-merge", ["a.wav", "b.wav"], { audioFormat: "ogg" }, "ogg", "audio/ogg"],
    ["audio-compress", ["input.wav"], {}, "mp3", "audio/mpeg"],
    ["audio-volume", ["input.wav"], {}, "mp3", "audio/mpeg"],
    ["audio-speed", ["input.wav"], {}, "mp3", "audio/mpeg"],
    ["audio-extract", ["input.mp4"], { audioFormat: "flac" }, "flac", "audio/flac"],
    ["video-convert", ["input.mov"], { videoFormat: "webm" }, "webm", "video/webm"],
    ["video-to-gif", ["input.mp4"], {}, "gif", "image/gif"],
    ["gif-to-video", ["input.gif"], {}, "mp4", "video/mp4"],
    ["video-extract-audio", ["input.mp4"], { audioFormat: "mp3" }, "mp3", "audio/mpeg"],
    ["video-trim", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-compress", ["input.mov"], {}, "mp4", "video/mp4"],
    ["video-resize", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-rotate", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-speed", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-reverse", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-mute", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-volume", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-watermark", ["input.mp4"], {}, "mp4", "video/mp4"],
    ["video-subtitles", ["input.mp4", "captions.srt"], {}, "mp4", "video/mp4"],
  ] as const;

  for (const [slug, inputs, options, extension, mime] of cases) {
    const plan = buildMediaCommand(slug, [...inputs], options);
    assert.equal(plan.outputExtension, extension, slug);
    assert.equal(plan.outputMime, mime, slug);
    assert.ok(plan.outputName.endsWith(`.${extension}`), slug);
  }
});

test("ffmpeg worker keeps load and run failures recoverable", () => {
  const workerSource = readFileSync(new URL("../public/media-ffmpeg-worker.js", import.meta.url), "utf8");
  assert.match(workerSource, /post\("error"/);
  assert.match(workerSource, /catch \(reason\)/);
  assert.match(workerSource, /ffmpeg-core\.wasm/);
  assert.doesNotMatch(workerSource, /ffmpeg-core\.worker\.js/);
});

test("representative media commands produce valid downloadable formats with ffmpeg", { skip: hasFfmpeg ? false : "ffmpeg and ffprobe are not available" }, () => {
  const dir = mkdtempSync(join(tmpdir(), "toolconv-media-"));
  try {
    runFfmpeg(["-f", "lavfi", "-i", "sine=frequency=440:duration=0.25", "input.wav"], dir);
    const audioPlan = buildMediaCommand("audio-convert", ["input.wav"], { audioFormat: "mp3", bitrate: "64k", outputName: "audio-output.mp3" });
    runFfmpeg(audioPlan.args, dir);
    assert.ok(existsSync(join(dir, audioPlan.outputName)));
    assert.match(probeFormat(audioPlan.outputName, dir), /mp3/);

    runFfmpeg(["-f", "lavfi", "-i", "testsrc=size=32x32:rate=5:duration=0.5", "-pix_fmt", "yuv420p", "input.mp4"], dir);
    const gifPlan = buildMediaCommand("video-to-gif", ["input.mp4"], { fps: 5, gifWidth: 32, outputName: "video-output.gif" });
    runFfmpeg(gifPlan.args, dir);
    assert.ok(existsSync(join(dir, gifPlan.outputName)));
    assert.match(readFileSync(join(dir, gifPlan.outputName)).subarray(0, 6).toString("ascii"), /^GIF8[79]a$/);

    const hqGifPlan = buildMediaCommand("video-to-gif", ["input.mp4"], {
      fps: 5,
      gifWidth: 32,
      highQualityPalette: true,
      outputName: "video-output-hq.gif",
    });
    runFfmpeg(hqGifPlan.args, dir);
    assert.ok(existsSync(join(dir, hqGifPlan.outputName)));
    assert.match(readFileSync(join(dir, hqGifPlan.outputName)).subarray(0, 6).toString("ascii"), /^GIF8[79]a$/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("atempoFilter chains speeds outside one FFmpeg atempo range", () => {
  assert.equal(atempoFilter(1.25), "atempo=1.25");
  assert.equal(atempoFilter(4), "atempo=2,atempo=2");
  assert.equal(atempoFilter(0.25), "atempo=0.5,atempo=0.5");
  assert.throws(() => atempoFilter(0), /greater than zero/);
});

test("video-to-gif validates and applies optional start/end trim arguments", () => {
  assert.equal(parseMediaTimeSeconds("12.5"), 12.5);
  assert.equal(parseMediaTimeSeconds("01:05"), 65);
  assert.equal(parseMediaTimeSeconds("00:02:10"), 130);
  assert.equal(parseMediaTimeSeconds("00:75:00"), null);
  assert.equal(parseMediaTimeSeconds("abc"), null);

  assert.equal(validateMediaTimeRange("", "").valid, true);
  assert.equal(validateMediaTimeRange("00:00:02", "00:00:07").valid, true);
  assert.equal(validateMediaTimeRange("00:00:07", "00:00:02").valid, false);
  assert.equal(validateMediaTimeRange("5", "5").valid, false);

  const trimmed = buildMediaCommand("video-to-gif", ["clip.mp4"], {
    startTime: "00:00:02",
    endTime: "00:00:07",
    fps: 10,
    gifWidth: 320,
  });
  assert.deepEqual(trimmed.args.slice(0, 6), ["-ss", "00:00:02", "-to", "00:00:07", "-i", "clip.mp4"]);
  assert.throws(() => buildMediaCommand("video-to-gif", ["clip.mp4"], { startTime: "10", endTime: "5" }), /greater than/);
});

test("video-to-gif supports high-quality palettegen/paletteuse filter graph and time formatting", () => {
  assert.equal(formatMediaTime(0), "00:00:00");
  assert.equal(formatMediaTime(5), "00:00:05");
  assert.equal(formatMediaTime(65.4), "00:01:05.4");
  assert.equal(formatMediaTime(3661.2), "01:01:01.2");
  assert.equal(formatMediaTime(-3), "00:00:00");
  assert.equal(parseMediaTimeSeconds(formatMediaTime(83.7)), 83.7);

  const hq = buildMediaCommand("video-to-gif", ["clip.mp4"], {
    startTime: "00:00:01",
    endTime: "00:00:04",
    fps: 12,
    gifWidth: 480,
    highQualityPalette: true,
  });
  assert.deepEqual(hq.args.slice(0, 6), ["-ss", "00:00:01", "-to", "00:00:04", "-i", "clip.mp4"]);
  const vfIndex = hq.args.indexOf("-vf");
  assert.ok(vfIndex !== -1);
  assert.match(hq.args[vfIndex + 1], /fps=12,scale=480:-1:flags=lanczos/);
  assert.match(hq.args[vfIndex + 1], /palettegen/);
  assert.match(hq.args[vfIndex + 1], /paletteuse/);
});
