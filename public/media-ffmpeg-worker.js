let ffmpegCore = null;
let loadingPromise = null;

const CORE_BASE = "/ffmpeg";
const UMD_SCRIPT_URL = `${CORE_BASE}/ffmpeg-core.umd.js`;

function post(type, payload = {}, transfer) {
  self.postMessage({ type, ...payload }, transfer || []);
}

function reportProgress(message) {
  const match = String(message).match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return;
  const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
  post("progress", { percent: Math.min(99, Math.max(1, Math.round(seconds * 8))) });
}

async function loadCore() {
  if (ffmpegCore) return ffmpegCore;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    importScripts(UMD_SCRIPT_URL);
    if (!self.createFFmpegCore) throw new Error("FFmpeg core is unavailable.");

    // @ffmpeg/core 0.12.6 的 UMD 发布物只包含主脚本与 wasm，避免声明不存在的 pthread worker。
    const urlsJson = JSON.stringify({
      wasmURL: `${CORE_BASE}/ffmpeg-core.wasm`,
    });

    ffmpegCore = await self.createFFmpegCore({
      mainScriptUrlOrBlob: `${UMD_SCRIPT_URL}#${btoa(urlsJson)}`,
      INITIAL_MEMORY: 536870912,
      locateFile: (path) => `${CORE_BASE}/${path}`,
      logger: (entry) => {
        if (entry && entry.message) reportProgress(entry.message);
      },
      print: reportProgress,
      printErr: (message) => {
        if (!String(message).includes("last message repeated") && !String(message).includes("Deprecated")) {
          post("log", { message: String(message) });
        }
      },
    });

    return ffmpegCore;
  })();

  return loadingPromise;
}

function cleanup(names) {
  if (!ffmpegCore) return;
  for (const name of names) {
    try {
      ffmpegCore.FS.unlink(name);
    } catch {
      // Worker 内部清理失败不影响主线程拿到的输出结果。
    }
  }
}

self.onmessage = async (event) => {
  const message = event.data || {};

  try {
    if (message.type === "load") {
      await loadCore();
      post("loaded", { id: message.id });
      return;
    }

    if (message.type !== "run") return;

    const core = await loadCore();
    const inputNames = [];
    for (const input of message.inputs || []) {
      core.FS.writeFile(input.name, new Uint8Array(input.data));
      inputNames.push(input.name);
    }

    core.ret = -1;
    post("progress", { percent: 1 });
    core.exec(...message.args);
    if (core.ret !== 0) throw new Error(`FFmpeg exited with code ${core.ret}.`);

    const output = core.FS.readFile(message.outputName);
    const outputBuffer = output.buffer.slice(output.byteOffset, output.byteOffset + output.byteLength);
    cleanup([...inputNames, message.outputName]);
    post("done", { id: message.id, data: outputBuffer }, [outputBuffer]);
  } catch (reason) {
    post("error", { id: message.id, message: reason instanceof Error ? reason.message : String(reason) });
  }
};
