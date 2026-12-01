import assert from "node:assert/strict";
import test from "node:test";
import { convertUnit, getUnitConverterConfig, UNIT_CONVERTERS } from "./unit-conversions";

function cfg(slug: string) {
  const config = getUnitConverterConfig(slug);
  assert.ok(config, `${slug} should exist`);
  return config;
}

function approx(actual: number, expected: number, epsilon = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= epsilon, `expected ${actual} to be close to ${expected}`);
}

test("registers the nine migrated unit converter workspaces", () => {
  assert.deepEqual(Object.keys(UNIT_CONVERTERS).sort(), [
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
  ].sort());
});

test("converts common linear units with stable factors", () => {
  approx(convertUnit(cfg("length-converter"), 1, "m", "ft"), 3.280839895);
  approx(convertUnit(cfg("weight-converter"), 1, "kg", "lb"), 2.2046226218);
  approx(convertUnit(cfg("speed-converter"), 100, "kph", "mph"), 62.137119232, 1e-5);
  approx(convertUnit(cfg("area-converter"), 1, "sqm", "sqft"), 10.763910417);
  approx(convertUnit(cfg("volume-converter"), 1, "gal", "l"), 3.785411784);
  approx(convertUnit(cfg("time-converter"), 2, "hour", "minute"), 120);
  approx(convertUnit(cfg("data-storage-converter"), 1, "gb", "mb"), 1000);
  approx(convertUnit(cfg("pressure-converter"), 1, "bar", "psi"), 14.503773773, 1e-5);
  approx(convertUnit(cfg("energy-converter"), 1, "kwh", "j"), 3600000);
});

test("长度换算的英寸示例与界面结果一致", () => {
  const config = cfg("length-converter");
  approx(convertUnit(config, 72, "in", "cm"), 182.88);
  approx(convertUnit(config, 66, "in", "cm"), 167.64);
});

test("converts temperature units without using linear factors", () => {
  approx(convertUnit(cfg("temperature-converter"), 0, "celsius", "fahrenheit"), 32);
  approx(convertUnit(cfg("temperature-converter"), 32, "fahrenheit", "celsius"), 0);
  approx(convertUnit(cfg("temperature-converter"), 273.15, "kelvin", "celsius"), 0);
});
