export interface TargetCompressParams {
  scale: number;
  quality: number;
}

export interface TargetCompressAttempt {
  iteration: number;
  maxIterations: number;
  params: TargetCompressParams;
  outputBytes: number;
}

export interface TargetCompressSearchResult<T> {
  bestPayload: T;
  bestParams: TargetCompressParams;
  outputBytes: number;
  targetBytes: number;
  iterations: number;
  maxIterations: number;
  reachedTarget: boolean;
  cancelled: boolean;
  attempts: TargetCompressAttempt[];
}

/**
 * 预设从最轻压缩（最高画质）到最强压缩（最低画质）的参数映射。
 * t = 0 为最接近下限（最小体积），t = 1 为最高画质。
 */
export function paramsForCompressionRatio(t: number): TargetCompressParams {
  const clamped = Math.min(1, Math.max(0, t));
  // 质量在 0.16–0.85 之间线性插值，缩放比例在 0.55–1.50 之间分段插值。
  const quality = Math.round((0.16 + clamped * 0.69) * 100) / 100;
  const scale = Math.round((0.55 + clamped * 0.95) * 100) / 100;
  return { scale, quality };
}

/**
 * 解析用户输入的目标文件大小（MB），返回字节数；非法时返回 null。
 */
export function parseTargetSizeMB(raw: string): number | null {
  const num = Number(raw.trim());
  if (!Number.isFinite(num) || num <= 0 || num > 500) return null;
  return Math.round(num * 1024 * 1024);
}

/**
 * 通过二分迭代逼近目标文件大小（上限 5-6 轮），保留满足目标且画质最高的结果；
 * 若已达下限仍超出目标，则返回体积最小的一次结果并标记 reachedTarget=false。
 */
export async function searchTargetCompressedPdf<T>(options: {
  targetBytes: number;
  maxIterations?: number;
  renderAttempt: (params: TargetCompressParams, iteration: number, maxIterations: number) => Promise<{ size: number; payload: T }>;
  onAttempt?: (attempt: TargetCompressAttempt) => void;
  isCancelled?: () => boolean;
}): Promise<TargetCompressSearchResult<T>> {
  const maxIterations = Math.min(6, Math.max(1, Math.trunc(options.maxIterations ?? 6)));
  const targetBytes = Math.max(1, Math.round(options.targetBytes));

  let low = 0;
  let high = 1;
  const attempts: TargetCompressAttempt[] = [];

  let bestUnder: { size: number; payload: T; params: TargetCompressParams; t: number } | null = null;
  let smallestOverall: { size: number; payload: T; params: TargetCompressParams } | null = null;
  let cancelled = false;

  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    if (options.isCancelled?.()) {
      cancelled = true;
      break;
    }

    // 首轮先试中档偏压缩 (t=0.5)，若次轮未达标可快速探到下限 (t=0) 避免白跑多轮。
    let t: number;
    if (iteration === 1) {
      t = 0.5;
    } else if (iteration === 2 && !bestUnder) {
      t = 0;
    } else {
      t = (low + high) / 2;
    }

    const params = paramsForCompressionRatio(t);
    const { size, payload } = await options.renderAttempt(params, iteration, maxIterations);
    const attempt: TargetCompressAttempt = { iteration, maxIterations, params, outputBytes: size };
    attempts.push(attempt);
    options.onAttempt?.(attempt);

    if (!smallestOverall || size < smallestOverall.size) {
      smallestOverall = { size, payload, params };
    }

    if (size <= targetBytes) {
      if (!bestUnder || t > bestUnder.t) {
        bestUnder = { size, payload, params, t };
      }
      low = t;
      // 已经落在目标体积的 88%~100% 区间内时，画质与体积权衡已足够理想，提前收敛。
      if (size >= targetBytes * 0.88) {
        break;
      }
    } else {
      high = t;
      // 若连最低档 (t=0) 都大于目标，则无需继续二分。
      if (t <= 0.001) {
        break;
      }
    }

    if (high - low < 0.04) {
      break;
    }
  }

  if (!smallestOverall) {
    throw new Error("Target compression cancelled before any attempt completed.");
  }

  const chosen = bestUnder ?? smallestOverall;
  return {
    bestPayload: chosen.payload,
    bestParams: chosen.params,
    outputBytes: chosen.size,
    targetBytes,
    iterations: attempts.length,
    maxIterations,
    reachedTarget: Boolean(bestUnder),
    cancelled,
    attempts,
  };
}
