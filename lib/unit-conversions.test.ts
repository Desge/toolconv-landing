import assert from "node:assert/strict";
import test from "node:test";
import {
  UNIT_CONVERTERS,
  buildUnitShareQuery,
  convertUnit,
  formatEditableValue,
  formatUnitValue,
  getConversionFormula,
  getPhysicalBoundaryWarning,
  getUnitConverterConfig,
  isBelowAbsoluteZero,
  parseUnitInput,
  resolveInitialUnitState,
} from "./unit-conversions";

function cfg(slug: string) {
  const config = getUnitConverterConfig(slug);
  assert.ok(config, `${slug} should exist`);
  return config;
}

function approx(actual: number, expected: number, epsilon = 1e-9) {
  assert.ok(
    Math.abs(actual - expected) <= epsilon,
    `expected ${actual} to be within ${epsilon} of ${expected} (diff=${Math.abs(actual - expected)})`,
  );
}

test("registers all ten unit converter workspaces with expected units", () => {
  assert.deepEqual(
    Object.keys(UNIT_CONVERTERS).sort(),
    [
      "area-converter",
      "data-storage-converter",
      "energy-converter",
      "length-converter",
      "pressure-converter",
      "speed-converter",
      "temperature-converter",
      "time-converter",
      "volume-converter",
      "weight-converter",
    ].sort(),
  );

  assert.equal(cfg("length-converter").units.length, 8);
  assert.equal(cfg("weight-converter").units.length, 7);
  assert.equal(cfg("temperature-converter").units.length, 4);
  assert.equal(cfg("volume-converter").units.length, 11);
  assert.equal(cfg("data-storage-converter").units.length, 12);
  assert.equal(cfg("area-converter").units.length, 9);
  assert.equal(cfg("speed-converter").units.length, 6);
  assert.equal(cfg("time-converter").units.length, 8);
  assert.equal(cfg("pressure-converter").units.length, 9);
  assert.equal(cfg("energy-converter").units.length, 9);
});

test("matches authoritative NIST / SI reference values across batch-1 and other categories", () => {
  // Length (1959 International Yard & Pound Agreement)
  approx(convertUnit(cfg("length-converter"), 1, "in", "cm"), 2.54, 1e-12);
  approx(convertUnit(cfg("length-converter"), 1, "ft", "m"), 0.3048, 1e-12);
  approx(convertUnit(cfg("length-converter"), 1, "yd", "m"), 0.9144, 1e-12);
  approx(convertUnit(cfg("length-converter"), 1, "mi", "m"), 1609.344, 1e-12);
  approx(convertUnit(cfg("length-converter"), 1, "m", "ft"), 1 / 0.3048, 1e-12);

  // Weight
  approx(convertUnit(cfg("weight-converter"), 1, "lb", "kg"), 0.45359237, 1e-12);
  approx(convertUnit(cfg("weight-converter"), 1, "oz", "kg"), 0.028349523125, 1e-12);
  approx(convertUnit(cfg("weight-converter"), 1, "lb", "oz"), 16, 1e-12);
  approx(convertUnit(cfg("weight-converter"), 1, "st", "lb"), 14, 1e-12);
  approx(convertUnit(cfg("weight-converter"), 1, "t", "kg"), 1000, 1e-12);

  // Temperature
  approx(convertUnit(cfg("temperature-converter"), 0, "celsius", "fahrenheit"), 32, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), 100, "celsius", "fahrenheit"), 212, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), 100, "celsius", "kelvin"), 373.15, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), -40, "celsius", "fahrenheit"), -40, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), 0, "kelvin", "celsius"), -273.15, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), 0, "kelvin", "rankine"), 0, 1e-12);
  approx(convertUnit(cfg("temperature-converter"), 32, "fahrenheit", "rankine"), 491.67, 1e-12);

  // Volume (US customary & metric)
  const vol = cfg("volume-converter");
  approx(convertUnit(vol, 1, "gal", "l"), 3.785411784, 1e-12);
  approx(convertUnit(vol, 1, "gal", "qt"), 4, 1e-12);
  approx(convertUnit(vol, 1, "gal", "pt"), 8, 1e-12);
  approx(convertUnit(vol, 1, "gal", "cup"), 16, 1e-12);
  approx(convertUnit(vol, 1, "gal", "floz"), 128, 1e-12);
  approx(convertUnit(vol, 1, "cup", "tbsp"), 16, 1e-12);
  approx(convertUnit(vol, 1, "cup", "tsp"), 48, 1e-12);
  approx(convertUnit(vol, 1, "tbsp", "tsp"), 3, 1e-12);
  approx(convertUnit(vol, 1, "floz", "l"), 0.0295735295625, 1e-12);
  approx(convertUnit(vol, 1, "l", "cl"), 100, 1e-12);
  approx(convertUnit(vol, 1, "m3", "l"), 1000, 1e-12);

  // Data storage (SI decimal 1000 vs IEC binary 1024)
  const data = cfg("data-storage-converter");
  approx(convertUnit(data, 1, "byte", "bit"), 8, 1e-12);
  approx(convertUnit(data, 1, "kb", "byte"), 1000, 1e-12);
  approx(convertUnit(data, 1, "kib", "byte"), 1024, 1e-12);
  approx(convertUnit(data, 1, "gb", "mb"), 1000, 1e-12);
  approx(convertUnit(data, 1, "gib", "mib"), 1024, 1e-12);
  approx(convertUnit(data, 1, "pb", "tb"), 1000, 1e-12);
  approx(convertUnit(data, 1, "pib", "tib"), 1024, 1e-12);
  approx(convertUnit(data, 1, "tb", "gib"), 1e12 / (1024 ** 3), 1e-9);

  // Batch-2 candidate categories: area, speed, time, pressure, energy exact & authoritative checks
  const area = cfg("area-converter");
  approx(convertUnit(area, 1, "sqcm", "sqmm"), 100, 1e-12);
  approx(convertUnit(area, 1, "sqm", "sqmm"), 1_000_000, 1e-9);
  approx(convertUnit(area, 1, "sqinch", "sqmm"), 645.16, 1e-12);
  approx(convertUnit(area, 1, "sqinch", "sqcm"), 6.4516, 1e-12);
  approx(convertUnit(area, 1, "sqft", "sqinch"), 144, 1e-9);
  approx(convertUnit(area, 1, "sqyd", "sqft"), 9, 1e-9);
  approx(convertUnit(area, 1, "acre", "sqft"), 43560, 1e-9);
  approx(convertUnit(area, 1, "ha", "sqm"), 10000, 1e-12);
  approx(convertUnit(area, 1, "sqkm", "ha"), 100, 1e-12);

  const speed = cfg("speed-converter");
  approx(convertUnit(speed, 3.6, "kph", "mps"), 1, 1e-12);
  approx(convertUnit(speed, 100, "kph", "mph"), 100 / 1.609344, 1e-9);
  approx(convertUnit(speed, 1, "knot", "kph"), 1.852, 1e-12);
  approx(convertUnit(speed, 1, "fps", "mps"), 0.3048, 1e-12);
  approx(convertUnit(speed, 1, "mach", "mps"), 340.29, 1e-12);
  approx(convertUnit(speed, 1, "mach", "kph"), 340.29 * 3.6, 1e-9);

  const time = cfg("time-converter");
  approx(convertUnit(time, 1, "s", "ms"), 1000, 1e-12);
  approx(convertUnit(time, 1, "minute", "ms"), 60000, 1e-9);
  approx(convertUnit(time, 1, "day", "s"), 86400, 1e-12);
  approx(convertUnit(time, 1, "week", "day"), 7, 1e-12);
  approx(convertUnit(time, 1, "year", "day"), 365.2425, 1e-12);
  approx(convertUnit(time, 1, "year", "month"), 12, 1e-12);
  approx(convertUnit(time, 1, "month", "day"), 30.436875, 1e-12);

  const pressure = cfg("pressure-converter");
  approx(convertUnit(pressure, 1, "bar", "mbar"), 1000, 1e-12);
  approx(convertUnit(pressure, 1, "mbar", "pa"), 100, 1e-12);
  approx(convertUnit(pressure, 1, "atm", "mbar"), 1013.25, 1e-12);
  approx(convertUnit(pressure, 1, "atm", "torr"), 760, 1e-12);
  approx(convertUnit(pressure, 1, "torr", "pa"), 101_325 / 760, 1e-12);
  approx(convertUnit(pressure, 1, "mmhg", "pa"), 133.322387415, 1e-12);
  approx(convertUnit(pressure, 1, "bar", "psi"), 14.503773773020923, 1e-9);
  approx(convertUnit(pressure, 1, "mpa", "bar"), 10, 1e-12);

  const energy = cfg("energy-converter");
  approx(convertUnit(energy, 1, "kwh", "j"), 3_600_000, 1e-12);
  approx(convertUnit(energy, 1, "kwh", "wh"), 1000, 1e-12);
  approx(convertUnit(energy, 1, "kcal", "cal"), 1000, 1e-12);
  approx(convertUnit(energy, 1, "cal", "j"), 4.184, 1e-12);
  approx(convertUnit(energy, 1, "btu", "j"), 1055.05585262, 1e-12);
  approx(convertUnit(energy, 1, "ev", "j"), 1.602176634e-19, 1e-30);
  approx(convertUnit(energy, 1, "ftlb", "j"), 1.3558179483314004, 1e-12);
});

test("round-trip conversion preserves precision across all 10 categories", () => {
  const testValues = [0, 1, 37.5, -12.25, 1024, 0.0005];
  for (const config of Object.values(UNIT_CONVERTERS)) {
    for (const from of config.units) {
      for (const to of config.units) {
        for (const v of testValues) {
          const forward = convertUnit(config, v, from.key, to.key);
          const back = convertUnit(config, forward, to.key, from.key);
          const tolerance = Math.max(1e-9, Math.abs(v) * 1e-9);
          approx(back, v, tolerance);
        }
      }
    }
  }
});

test("handles edge inputs: zero, negative, extreme values, and invalid inputs", () => {
  const length = cfg("length-converter");
  assert.equal(convertUnit(length, 0, "m", "ft"), 0);
  approx(convertUnit(length, -10, "m", "cm"), -1000, 1e-12);
  approx(convertUnit(length, 1e12, "mm", "km"), 1e6, 1e-6);
  approx(convertUnit(length, 1e-9, "km", "mm"), 1e-3, 1e-12);
  assert.ok(Number.isNaN(convertUnit(length, Number.NaN, "m", "ft")));
  assert.ok(Number.isNaN(convertUnit(length, Number.POSITIVE_INFINITY, "m", "ft")));
  assert.ok(Number.isNaN(convertUnit(length, 1, "unknown", "m")));
  assert.ok(Number.isNaN(convertUnit(cfg("temperature-converter"), 10, "unknown", "celsius")));

  assert.equal(parseUnitInput("1,024.5"), 1024.5);
  assert.equal(parseUnitInput("  -40 "), -40);
  assert.equal(parseUnitInput("0"), 0);
  assert.ok(Number.isNaN(parseUnitInput("")));
  assert.ok(Number.isNaN(parseUnitInput("abc")));
  assert.ok(Number.isNaN(parseUnitInput("12abc")));
});

test("formats numbers cleanly without floating-point tail or unnecessary scientific notation", () => {
  // 10 in -> cm = 25.4 (must not show 25.400000000000002)
  const tenInCm = convertUnit(cfg("length-converter"), 10, "in", "cm");
  assert.equal(formatUnitValue(tenInCm, "en", "auto"), "25.4");
  assert.equal(formatEditableValue(tenInCm, "auto"), "25.4");

  // 1 TB in bytes = 1,000,000,000,000 (must stay readable standard notation, not 1E12)
  const oneTbInBytes = convertUnit(cfg("data-storage-converter"), 1, "tb", "byte");
  assert.equal(formatUnitValue(oneTbInBytes, "en", "auto"), "1,000,000,000,000");

  // Precision overrides
  const oneMeterInFeet = convertUnit(cfg("length-converter"), 1, "m", "ft");
  assert.equal(formatUnitValue(oneMeterInFeet, "en", 2), "3.28");
  assert.equal(formatUnitValue(oneMeterInFeet, "en", 4), "3.2808");
  assert.equal(formatUnitValue(oneMeterInFeet, "en", 6), "3.28084");
  assert.equal(formatUnitValue(oneMeterInFeet, "en", 8), "3.2808399");

  // Very tiny and huge numbers switch to scientific notation cleanly
  assert.match(formatUnitValue(1e-8, "en", "auto"), /E-8/i);
  assert.match(formatUnitValue(1e16, "en", "auto"), /E16/i);

  // -0 normalizes to 0
  assert.equal(formatUnitValue(-0, "en"), "0");
  assert.equal(formatEditableValue(-0), "0");
  assert.equal(formatUnitValue(Number.NaN, "en"), "");
});

test("generates dynamic formulas without IEEE 754 noise for all pairs", () => {
  const length = cfg("length-converter");
  assert.equal(getConversionFormula(length, "in", "cm"), "cm = in × 2.54 (1 in = 2.54 cm)");
  assert.equal(getConversionFormula(length, "cm", "in"), "in = cm ÷ 2.54 (1 cm ≈ 0.393701 in)");
  assert.ok(!getConversionFormula(length, "cm", "in").includes("0.3937007874"));
  assert.equal(getConversionFormula(length, "m", "m"), "1 m = 1 m");

  const temp = cfg("temperature-converter");
  assert.equal(getConversionFormula(temp, "celsius", "fahrenheit"), "°F = (°C × 9/5) + 32");
  assert.equal(getConversionFormula(temp, "fahrenheit", "celsius"), "°C = (°F − 32) × 5/9");
  assert.equal(getConversionFormula(temp, "celsius", "kelvin"), "K = °C + 273.15");
  assert.equal(getConversionFormula(temp, "fahrenheit", "rankine"), "°R = °F + 459.67");

  const data = cfg("data-storage-converter");
  assert.equal(getConversionFormula(data, "kib", "byte"), "B = KiB × 1,024 (1 KiB = 1,024 B)");
  assert.equal(getConversionFormula(data, "kb", "byte"), "B = KB × 1,000 (1 KB = 1,000 B)");
  assert.equal(getConversionFormula(data, "bit", "byte"), "B = b ÷ 8 (1 b = 0.125 B)");

  // Dynamic formula assertions for newly added batch-2 units
  assert.equal(getConversionFormula(cfg("area-converter"), "sqinch", "sqmm"), "mm² = in² × 645.16 (1 in² = 645.16 mm²)");
  assert.equal(getConversionFormula(cfg("speed-converter"), "mach", "mps"), "m/s = Mach × 340.29 (1 Mach = 340.29 m/s)");
  assert.equal(getConversionFormula(cfg("time-converter"), "s", "ms"), "ms = s × 1,000 (1 s = 1,000 ms)");
  assert.equal(getConversionFormula(cfg("time-converter"), "ms", "s"), "s = ms ÷ 1,000 (1 ms = 0.001 s)");
  assert.equal(getConversionFormula(cfg("pressure-converter"), "bar", "mbar"), "mbar = bar × 1,000 (1 bar = 1,000 mbar)");
  assert.equal(getConversionFormula(cfg("pressure-converter"), "atm", "torr"), "Torr = atm × 760 (1 atm = 760 Torr)");
  assert.match(getConversionFormula(cfg("energy-converter"), "ftlb", "j"), /^J ≈ ft·lbf × 1\.35582/);

  // Ensure every single pair across all 10 categories produces a non-empty formula
  for (const config of Object.values(UNIT_CONVERTERS)) {
    for (const from of config.units) {
      for (const to of config.units) {
        const formula = getConversionFormula(config, from.key, to.key);
        assert.ok(formula.length > 0, `Empty formula for ${config.slug} ${from.key}->${to.key}`);
      }
    }
  }
});

test("detects absolute zero boundary and provides friendly bilingual warnings", () => {
  const temp = cfg("temperature-converter");
  assert.equal(isBelowAbsoluteZero(-273.15, "celsius"), false);
  assert.equal(isBelowAbsoluteZero(-273.16, "celsius"), true);
  assert.equal(isBelowAbsoluteZero(-459.67, "fahrenheit"), false);
  assert.equal(isBelowAbsoluteZero(-460, "fahrenheit"), true);
  assert.equal(isBelowAbsoluteZero(0, "kelvin"), false);
  assert.equal(isBelowAbsoluteZero(-0.01, "kelvin"), true);
  assert.equal(isBelowAbsoluteZero(0, "rankine"), false);
  assert.equal(isBelowAbsoluteZero(-1, "rankine"), true);

  const enWarning = getPhysicalBoundaryWarning(temp, -300, "celsius", "en");
  const zhWarning = getPhysicalBoundaryWarning(temp, -300, "celsius", "zh");
  assert.ok(enWarning && enWarning.includes("absolute zero"));
  assert.ok(zhWarning && zhWarning.includes("绝对零度"));
  assert.equal(getPhysicalBoundaryWarning(temp, -273.15, "celsius", "en"), null);
  assert.equal(getPhysicalBoundaryWarning(cfg("length-converter"), -5, "m", "en"), null);
});

test("validates shareable URL query state and falls back safely", () => {
  const length = cfg("length-converter");
  assert.deepEqual(resolveInitialUnitState(length, { from: "in", to: "cm", v: "12.5" }), {
    from: "in",
    to: "cm",
    value: "12.5",
  });
  assert.deepEqual(resolveInitialUnitState(length, { from: "bad", to: "also-bad", v: "not-num" }), {
    from: "m",
    to: "ft",
    value: "1",
  });
  assert.equal(buildUnitShareQuery(length, { from: "in", to: "cm", value: "10" }), "?from=in&to=cm&v=10");

  // Validate query state resolution for newly added batch-2 unit keys
  assert.deepEqual(resolveInitialUnitState(cfg("area-converter"), { from: "sqinch", to: "sqmm", v: "2" }), {
    from: "sqinch",
    to: "sqmm",
    value: "2",
  });
  assert.deepEqual(resolveInitialUnitState(cfg("speed-converter"), { from: "mach", to: "kph", v: "0.85" }), {
    from: "mach",
    to: "kph",
    value: "0.85",
  });
  assert.deepEqual(resolveInitialUnitState(cfg("time-converter"), { from: "ms", to: "s", v: "2500" }), {
    from: "ms",
    to: "s",
    value: "2500",
  });
  assert.deepEqual(resolveInitialUnitState(cfg("pressure-converter"), { from: "mbar", to: "torr", v: "1013.25" }), {
    from: "mbar",
    to: "torr",
    value: "1013.25",
  });
  assert.deepEqual(resolveInitialUnitState(cfg("energy-converter"), { from: "ftlb", to: "j", v: "100" }), {
    from: "ftlb",
    to: "j",
    value: "100",
  });
});
