import assert from "node:assert/strict";
import test from "node:test";
import { calculateTool, CalcProcessingError, CALC_TOOL_DEFINITIONS, defaultCalcValues, isMigratedCalcTool } from "./calc-processing";

test("calculates percentage of a value", () => {
  const result = calculateTool("percentage-calculator", { percent: "15", value: "240" }, "en");
  assert.equal(result.primary.value, "36");
});

test("工具说明示例使用输入的百分比和带符号的原值", () => {
  const portion = calculateTool("percentage-calculator", { percent: "12.5", value: "240" }, "en");
  assert.equal(portion.primary.value, "30");

  const decline = calculateTool("percentage-change-calculator", { oldValue: "80", newValue: "60" }, "en");
  assert.equal(decline.primary.value, "-25%");
  assert.equal(decline.rows[0].value, "-20");

  const negativeBaseline = calculateTool("percentage-change-calculator", { oldValue: "-50", newValue: "-25" }, "en");
  assert.equal(negativeBaseline.primary.value, "-50%");
  assert.equal(negativeBaseline.rows[0].value, "25");
  assert.throws(() => calculateTool("percentage-change-calculator", { oldValue: "0", newValue: "1" }, "en"), CalcProcessingError);
});

test("平均值忽略空白字段且计入零值", () => {
  const example = calculateTool("average-calculator", { value1: "12", value2: "18", value3: "30", value4: "", value5: "" }, "en");
  assert.equal(example.primary.value, "20");
  const includingZero = calculateTool("average-calculator", { value1: "12", value2: "18", value3: "30", value4: "0", value5: "" }, "en");
  assert.equal(includingZero.primary.value, "15");
  assert.equal(includingZero.rows[1].value, "4");
});

test("all registered calculators produce a default result", () => {
  for (const slug of Object.keys(CALC_TOOL_DEFINITIONS)) {
    assert.equal(isMigratedCalcTool(slug), true);
    const result = calculateTool(slug as keyof typeof CALC_TOOL_DEFINITIONS, defaultCalcValues(slug as keyof typeof CALC_TOOL_DEFINITIONS), "en");
    assert.ok(result.primary.value.length > 0, slug);
  }
});

test("calculates percentage change, fractions, ratios, averages, and discounts", () => {
  assert.equal(calculateTool("percentage-change-calculator", { oldValue: "120", newValue: "150" }, "en").primary.value, "25%");
  assert.equal(calculateTool("fraction-calculator", { numeratorA: "1", denominatorA: "2", operation: "add", numeratorB: "1", denominatorB: "3" }, "en").primary.value, "5/6");
  assert.equal(calculateTool("ratio-calculator", { partA: "16", partB: "24", targetA: "10" }, "en").primary.value, "2:3");
  assert.equal(calculateTool("average-calculator", { value1: "10", value2: "20", value3: "30", value4: "", value5: "" }, "en").primary.value, "20");
  assert.equal(calculateTool("discount-calculator", { originalPrice: "100", discountPercent: "20", taxPercent: "10" }, "en").primary.value, "$88.00");
});

test("calculates zero-interest loan payment", () => {
  const result = calculateTool("loan-calculator", { loanAmount: "12000", interestRate: "0", loanTerm: "1" }, "en");
  assert.equal(result.primary.value, "$1,000.00");
  assert.equal(result.rows[1].value, "$0.00");
});

test("calculates mortgage example", () => {
  const result = calculateTool("mortgage-calculator", { homePrice: "400000", downPayment: "80000", interestRate: "6.5", loanTerm: "30" }, "en");
  assert.equal(result.primary.value, "$2,022.62");
  assert.equal(result.rows[0].value, "$320,000.00");
});

test("calculates finance calculators", () => {
  const compound = calculateTool("compound-interest-calculator", { principal: "10000", annualRate: "6", years: "10", compoundsPerYear: "12" }, "en");
  assert.match(compound.primary.value, /\$18,193/);
  const simple = calculateTool("simple-interest-calculator", { principal: "10000", annualRate: "5", years: "3" }, "en");
  assert.equal(simple.rows[0].value, "$1,500.00");
  const savings = calculateTool("savings-calculator", { initial: "5000", monthlyContribution: "300", annualRate: "4", years: "5" }, "en");
  assert.match(savings.primary.value, /\$25,/);
  const roi = calculateTool("investment-return-calculator", { startingValue: "10000", endingValue: "13500", contributions: "1000" }, "en");
  assert.equal(roi.primary.value, "22.73%");
  const monthly = calculateTool("monthly-payment-calculator", { loanAmount: "30000", interestRate: "7", loanTerm: "4" }, "en");
  assert.equal(monthly.primary.value, "$718.39");
  const amortization = calculateTool("amortization-calculator", { loanAmount: "250000", interestRate: "6", loanTerm: "30" }, "en");
  assert.equal(amortization.primary.value, "$1,498.88");
});

test("calculates BMI", () => {
  const result = calculateTool("bmi-calculator", { weightKg: "70", heightCm: "175" }, "en");
  assert.equal(result.primary.value, "22.9");
});

test("calculates health, pace, and material estimators", () => {
  assert.equal(calculateTool("bmr-calculator", { sex: "male", weightKg: "70", heightCm: "175", ageYears: "30" }, "en").primary.value, "1,649 kcal/day");
  assert.equal(calculateTool("tdee-calculator", { sex: "male", weightKg: "70", heightCm: "175", ageYears: "30", activityFactor: "1.55" }, "en").primary.value, "2,556 kcal/day");
  assert.equal(calculateTool("calorie-calculator", { sex: "female", weightKg: "62", heightCm: "168", ageYears: "28", activityFactor: "1.375" }, "en").primary.value, "1,882 kcal/day");
  assert.match(calculateTool("body-fat-calculator", { sex: "male", heightCm: "175", waistCm: "84", neckCm: "38", hipCm: "96" }, "en").primary.value, /%/);
  assert.equal(calculateTool("running-pace-calculator", { distanceKm: "10", hours: "0", minutes: "50", seconds: "0" }, "en").primary.value, "5:00 /km");
  assert.equal(calculateTool("concrete-calculator", { lengthM: "5", widthM: "3", depthM: "0.12", wastePercent: "10" }, "en").primary.value, "1.98 m3");
  assert.equal(calculateTool("paint-calculator", { areaSqm: "60", coats: "2", coverageSqmPerL: "10", wastePercent: "10" }, "en").primary.value, "13.2 L");
  assert.equal(calculateTool("flooring-calculator", { areaSqm: "42", boxCoverageSqm: "2.2", wastePercent: "8" }, "en").primary.value, "21");
});

test("瓷砖片数按原始十进制处理整数边界", () => {
  const values = { tileWidthCm: "60", tileHeightCm: "60", wastePercent: "10" };
  for (const [areaSqm, expected] of [
    ["18", "55"],
    ["17.999999999999999", "55"],
    ["18.000000000000001", "56"],
  ]) {
    const result = calculateTool("tile-calculator", { ...values, areaSqm }, "en");
    assert.equal(result.primary.value, expected, areaSqm);
    assert.deepEqual(result.rows.map((row) => row.value), ["19.8 m2", "0.36 m2"]);
  }
});

test("地板箱数和预计覆盖面积按十进制处理整数边界", () => {
  const values = { boxCoverageSqm: ".3", wastePercent: "8" };
  for (const [areaSqm, expected, coverage] of [
    ["2.5e0", "9", "2.7 m2"],
    ["2.4999999999999999", "9", "2.7 m2"],
    ["2.5000000000000001", "10", "3 m2"],
  ]) {
    const result = calculateTool("flooring-calculator", { ...values, areaSqm }, "zh");
    assert.equal(result.primary.value, expected, areaSqm);
    assert.deepEqual(result.rows.map((row) => row.value), ["2.7 m2", coverage]);
  }
});

test("双语材料计算保留实际面积精度和整片、整箱边界", () => {
  for (const locale of ["en", "zh"] as const) {
    assert.equal(calculateTool("tile-calculator", defaultCalcValues("tile-calculator"), locale).primary.value, "55");
    for (const [areaSqm, count] of [["4.2", "32"], ["4.02", "30"], ["4.021", "31"]]) {
      const result = calculateTool("tile-calculator", {
        areaSqm, tileWidthCm: "67", tileHeightCm: "20", wastePercent: "0",
      }, locale);
      assert.equal(result.primary.value, count, areaSqm);
      assert.deepEqual(result.rows.map(({ value }) => value), [`${areaSqm} m2`, "0.134 m2"]);
    }
    for (const [areaSqm, count, areaWithWaste] of [["2.5", "9", "2.7"], ["2.51", "10", "2.7108"]]) {
      const result = calculateTool("flooring-calculator", { areaSqm, boxCoverageSqm: "0.3", wastePercent: "8" }, locale);
      assert.equal(result.primary.value, count, areaSqm);
      assert.equal(result.rows[0].value, `${areaWithWaste} m2`);
    }
  }
});

test("材料数量使用厘米小数尺寸、每箱小数覆盖面积和小数损耗", () => {
  const tiles = calculateTool("tile-calculator", {
    areaSqm: "4.021", tileWidthCm: "67.01", tileHeightCm: "20.02", wastePercent: "0",
  }, "en");
  assert.equal(tiles.primary.value, "30");
  assert.equal(tiles.rows[1].value, "0.13415402 m2");
  assert.equal(calculateTool("tile-calculator", {
    areaSqm: "4.02", tileWidthCm: "67", tileHeightCm: "20", wastePercent: "0.025",
  }, "en").primary.value, "31");

  const flooring = calculateTool("flooring-calculator", { areaSqm: "2.51", boxCoverageSqm: "0.301", wastePercent: "8" }, "zh");
  assert.equal(flooring.primary.value, "10");
  assert.equal(flooring.rows[1].value, "3.01 m2");
});

test("材料面积、尺寸和覆盖必须为正值，非负损耗可以为零", () => {
  const inputs = [
    ["tile-calculator", ["areaSqm", "tileWidthCm", "tileHeightCm"]],
    ["flooring-calculator", ["areaSqm", "boxCoverageSqm"]],
  ] as const;
  for (const [slug, fields] of inputs) {
    const defaults = defaultCalcValues(slug);
    for (const field of fields) {
      for (const invalid of ["", "0", "-0.01", "Infinity"]) {
        assert.throws(() => calculateTool(slug, { ...defaults, [field]: invalid }, "en"), {
          name: "CalcProcessingError", field,
        });
      }
    }
    assert.throws(() => calculateTool(slug, { ...defaults, wastePercent: "-0.01" }, "zh"), {
      name: "CalcProcessingError", field: "wastePercent",
    });
    assert.deepEqual(calculateTool(slug, { ...defaults, wastePercent: "" }, "zh"),
      calculateTool(slug, { ...defaults, wastePercent: "0" }, "zh"));
  }
});

test("材料箱数保留极小正损耗以及超过安全整数的结果", () => {
  const values = { boxCoverageSqm: "0.1", wastePercent: "1e-9999999999" };
  const exact = calculateTool("flooring-calculator", { ...values, areaSqm: "0.3" }, "en");
  assert.equal(exact.primary.value, "4");
  const below = calculateTool("flooring-calculator", { ...values, areaSqm: "0.29" }, "en");
  assert.equal(below.primary.value, "3");
  const large = calculateTool("flooring-calculator", {
    areaSqm: "900719925474099.3", boxCoverageSqm: "0.1", wastePercent: "",
  }, "en");
  assert.equal(large.primary.value, "9,007,199,254,740,993");
});

test("瓷砖和地板说明示例分别向上取整到整片和整箱", () => {
  const tiles = calculateTool("tile-calculator", {
    areaSqm: "12", tileWidthCm: "30", tileHeightCm: "60", wastePercent: "10",
  }, "en");
  assert.equal(tiles.primary.value, "74");
  assert.deepEqual(tiles.rows.map((row) => row.value), ["13.2 m2", "0.18 m2"]);

  const flooring = calculateTool("flooring-calculator", {
    areaSqm: "25", boxCoverageSqm: "2.4", wastePercent: "8",
  }, "en");
  assert.equal(flooring.primary.value, "12");
  assert.deepEqual(flooring.rows.map((row) => row.value), ["27 m2", "28.8 m2"]);
});

test("calculates exact age parts", () => {
  const result = calculateTool("age-calculator", { birthDate: "1990-01-01", targetDate: "2026-06-30" }, "en");
  assert.equal(result.primary.value, "36y 5m 29d");
});

test("calculates leap-year date difference", () => {
  const result = calculateTool("date-difference-calculator", { startDate: "2024-02-28", endDate: "2024-03-01" }, "en");
  assert.equal(result.primary.value, "2");
  assert.equal(result.rows[1].value, "3");
});

test("calculates date and time tools", () => {
  assert.match(calculateTool("add-subtract-days-calculator", { startDate: "2026-07-01", operation: "add", days: "30" }, "en").primary.value, /July 31, 2026/);
  assert.equal(calculateTool("business-days-calculator", { startDate: "2026-07-01", endDate: "2026-07-31" }, "en").primary.value, "23");
  assert.equal(calculateTool("hours-calculator", { startHour: "9", endHour: "17.5", breakMinutes: "30" }, "en").primary.value, "8h 0m");
  assert.equal(calculateTool("time-card-calculator", { day1Hours: "8", day2Hours: "8", day3Hours: "8", day4Hours: "8", day5Hours: "9", overtimeAfter: "40" }, "en").rows[1].value, "1");
});

test("rejects invalid mortgage down payment", () => {
  assert.throws(
    () => calculateTool("mortgage-calculator", { homePrice: "400000", downPayment: "400000", interestRate: "6.5", loanTerm: "30" }, "en"),
    (error) => error instanceof CalcProcessingError && error.field === "downPayment"
  );
});

test("普通计算器拒绝空或纯空白的数值输入而不按 0 计算", () => {
  for (const blank of ["", "   "]) {
    assert.throws(
      () => calculateTool("percentage-calculator", { percent: blank, value: "240" }, "en"),
      { name: "CalcProcessingError", message: "Enter a valid number.", field: "percent" }
    );
    assert.throws(
      () => calculateTool("percentage-calculator", { percent: "15", value: blank }, "en"),
      { name: "CalcProcessingError", message: "Enter a valid number.", field: "value" }
    );
    assert.throws(
      () => calculateTool("discount-calculator", { originalPrice: "100", discountPercent: "20", taxPercent: blank }, "en"),
      { name: "CalcProcessingError", field: "taxPercent" }
    );
    assert.throws(
      () => calculateTool("loan-calculator", { loanAmount: "10000", interestRate: blank, loanTerm: "5" }, "en"),
      { name: "CalcProcessingError", field: "interestRate" }
    );
    assert.throws(
      () => calculateTool("hours-calculator", { startHour: "9", endHour: blank, breakMinutes: "30" }, "en"),
      { name: "CalcProcessingError", field: "endHour" }
    );
  }
  assert.equal(calculateTool("percentage-calculator", { percent: " 15 ", value: "240" }, "en").primary.value, "36");
});
