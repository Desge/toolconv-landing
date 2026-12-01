const ZERO = BigInt(0);
const ONE = BigInt(1);
const TEN = BigInt(10);
const HUNDRED = BigInt(100);

type Decimal = {
  coefficient: bigint;
  exponent: bigint;
};

// 调用方先执行原有数值校验。保留原始十进制位，避免 Number 吞掉整数边界两侧的差值。
export function materialDecimal(input: string): Decimal {
  const value = input.trim();
  const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(value);
  if (!match) return { coefficient: BigInt(value), exponent: ZERO };

  const [, sign, whole, fraction = "", exponent = "0"] = match;
  const coefficient = BigInt(whole + fraction);
  // 通过非负校验的负号输入只能是零，或在 Number 中下溢为负零。
  if (sign === "-" || coefficient === ZERO) return { coefficient: ZERO, exponent: ZERO };
  return { coefficient, exponent: BigInt(exponent) - BigInt(fraction.length) };
}

export function tileAreaInSquareMeters(width: Decimal, height: Decimal): Decimal {
  return {
    coefficient: width.coefficient * height.coefficient,
    exponent: width.exponent + height.exponent - BigInt(4),
  };
}

export function coveredArea(count: bigint, coverage: Decimal): number {
  return Number(`${count * coverage.coefficient}e${coverage.exponent}`);
}

function ceilQuotient(numerator: bigint, denominator: bigint): bigint {
  return (numerator + denominator - ONE) / denominator;
}

export function materialCount(area: Decimal, coverage: Decimal, waste: Decimal): bigint {
  const exponent = area.exponent - coverage.exponent;
  const numerator = exponent >= ZERO ? area.coefficient * TEN ** exponent : area.coefficient;
  const denominator = exponent < ZERO ? coverage.coefficient * TEN ** -exponent : coverage.coefficient;
  if (waste.coefficient === ZERO) return ceilQuotient(numerator, denominator);

  const wasteNumerator = numerator * waste.coefficient;
  if (waste.exponent >= ZERO) {
    return ceilQuotient(numerator * HUNDRED + wasteNumerator * TEN ** waste.exponent, denominator * HUNDRED);
  }

  // 极小的正损耗在分子上增加不到 1，仍会跨过恰好为整数的边界，无需构造极大的 10 的幂。
  const scale = -waste.exponent;
  if (scale >= BigInt(wasteNumerator.toString().length)) return numerator / denominator + ONE;

  const factor = HUNDRED * TEN ** scale;
  return ceilQuotient(numerator * factor + wasteNumerator, denominator * factor);
}
