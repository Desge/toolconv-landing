import assert from "node:assert/strict";
import test from "node:test";
import bwipjs from "bwip-js/node";
import {
  BARCODE_FORMATS,
  BULK_QR_PNG_SIZES,
  DEFAULT_QR_DESIGN,
  QR_PNG_SIZES,
  barcodeEncoder,
  barcodeRenderOptions,
  buildQrPayload,
  calculateGs1,
  classifyQrPayload,
  contrastRatio,
  gs1CheckDigit,
  isMigratedQrTool,
  normalizeBarcode,
  normalizeBulkQrFileContent,
  parseBulkQrInput,
  parseBarcodeLabelRows,
  renderQrSvg,
  safeQrFilename,
  QrValidationError,
} from "./qr-processing";

test("isMigratedQrTool recognizes migrated QR and GS1 tools", () => {
  assert.equal(isMigratedQrTool("url-qr-code-generator"), true);
  assert.equal(isMigratedQrTool("bulk-qr-code-generator"), true);
  assert.equal(isMigratedQrTool("qr-code-scanner"), true);
  assert.equal(isMigratedQrTool("barcode-generator"), true);
  assert.equal(isMigratedQrTool("printable-barcode-labels"), true);
  assert.equal(isMigratedQrTool("gs1-check-digit-calculator"), true);
  assert.equal(isMigratedQrTool("dns-lookup"), false);
});

test("buildQrPayload builds and escapes Wi-Fi payloads", () => {
  const payload = buildQrPayload("wifi-qr-code-generator", {
    ssid: "Café;Guest,5G\\North",
    security: "WPA",
    password: "p;a,s:s\\word\"2026",
    hidden: true,
  });
  assert.equal(payload, "WIFI:T:WPA;S:Café\\;Guest\\,5G\\\\North;P:p\\;a\\,s\\:s\\\\word\\\"2026;H:true;;");
});

test("buildQrPayload builds vCard 4.0 with escaped fields", () => {
  const payload = buildQrPayload("vcard-qr-code-generator", {
    name: "Li, Lei",
    organization: "Tool;Conv",
    email: "li@example.com",
  });
  assert.match(payload, /VERSION:4\.0/);
  assert.match(payload, /FN:Li\\, Lei/);
  assert.match(payload, /ORG:Tool\\;Conv/);
  assert.match(payload, /\r\nEND:VCARD$/);
});

test("buildQrPayload rejects unsafe URL schemes", () => {
  assert.throws(() => buildQrPayload("url-qr-code-generator", { url: "javascript:alert(1)" }), QrValidationError);
});

test("buildQrPayload builds URI payloads", () => {
  assert.equal(buildQrPayload("email-qr-code-generator", { email: "hello@example.com", subject: "Hello world" }), "mailto:hello@example.com?subject=Hello%20world");
  assert.equal(buildQrPayload("sms-qr-code-generator", { phone: "+1 201 555 0123", message: "Hello" }), "sms:+12015550123?body=Hello");
  assert.equal(buildQrPayload("phone-qr-code-generator", { phone: "+1 201 555 0123" }), "tel:+12015550123");
});

test("buildQrPayload builds calendar payload and validates order", () => {
  const payload = buildQrPayload("calendar-event-qr-code-generator", {
    eventTitle: "Review",
    start: "2026-07-15T10:00",
    end: "2026-07-15T11:00",
    timezone: "Asia/Shanghai",
  });
  assert.match(payload, /BEGIN:VCALENDAR/);
  assert.match(payload, /DTSTART;TZID=Asia\/Shanghai:20260715T100000/);
  assert.match(payload, /SUMMARY:Review/);
  assert.throws(() => buildQrPayload("calendar-event-qr-code-generator", { eventTitle: "Bad", start: "2026-07-15T11:00", end: "2026-07-15T10:00" }), QrValidationError);
});

test("buildQrPayload builds all-day events with exclusive DTEND", () => {
  const payload = buildQrPayload("calendar-event-qr-code-generator", {
    eventTitle: "Holiday",
    start: "2026-07-15",
    end: "2026-07-15",
    allDay: true,
  });
  assert.match(payload, /DTSTART;VALUE=DATE:20260715/);
  assert.match(payload, /DTEND;VALUE=DATE:20260716/);
});

test("renderQrSvg renders standalone SVG output", () => {
  const result = renderQrSvg("url-qr-code-generator", { url: "https://toolconv.com" }, DEFAULT_QR_DESIGN);
  assert.match(result.svg, /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(result.dataUrl, /^data:image\/svg\+xml;charset=utf-8,/);
  assert.ok(result.moduleCount >= 21);
});

test("renderQrSvg uses design background for logo backdrop and warns below H", () => {
  assert.deepEqual(QR_PNG_SIZES, [512, 1024, 2048]);
  const logo = "data:image/png;base64,AAAA";
  const darkLowEcc = renderQrSvg(
    "qr-code-with-logo",
    { url: "https://toolconv.com" },
    { ...DEFAULT_QR_DESIGN, foreground: "#ffffff", background: "#0f172a", errorCorrectionLevel: "M" },
    logo,
  );
  assert.match(darkLowEcc.svg, /rx="2" fill="#0f172a"/);
  assert.doesNotMatch(darkLowEcc.svg, /rx="2" fill="#fff"/);
  assert.ok(darkLowEcc.warnings.some((w) => /below H/i.test(w)));

  const highEcc = renderQrSvg(
    "qr-code-with-logo",
    { url: "https://toolconv.com" },
    { ...DEFAULT_QR_DESIGN, background: "#112233", errorCorrectionLevel: "H" },
    logo,
  );
  assert.match(highEcc.svg, /rx="2" fill="#112233"/);
  assert.ok(!highEcc.warnings.some((w) => /below H/i.test(w)));
});

test("contrastRatio reports high contrast for black and white", () => {
  assert.ok(contrastRatio("#000000", "#ffffff") > 20);
});

test("calculates GS1 Mod-10 check digits", () => {
  assert.equal(gs1CheckDigit("400638133393"), "1");
  assert.equal(gs1CheckDigit("9638507"), "4");
  assert.equal(gs1CheckDigit("03600029145"), "2");
});

test("calculates and validates supported GS1 lengths", () => {
  assert.deepEqual(calculateGs1("400638133393", "gtin13"), {
    base: "400638133393",
    checkDigit: "1",
    full: "4006381333931",
    valid: true,
    mode: "calculated",
  });
  assert.equal(calculateGs1("4006381333931", "gtin13").valid, true);
  assert.equal(calculateGs1("4006381333932", "gtin13").valid, false);
});

test("normalizes supported barcode values", () => {
  assert.equal(normalizeBarcode("ean13", "400638133393"), "4006381333931");
  assert.equal(normalizeBarcode("ean13", "4006381333931"), "4006381333931");
  assert.equal(normalizeBarcode("code39", "toolconv-26"), "TOOLCONV-26");
  assert.throws(() => normalizeBarcode("upca", "036000291453"), /Invalid check digit/);
  assert.throws(() => normalizeBarcode("code39", "not_supported!"), /Code 39/);
});

test("renders published barcode formats as standalone SVG", () => {
  const samples = {
    code128: "TOOLCONV-2026-001",
    code39: "TOOLCONV-2026",
    ean13: "400638133393",
    ean8: "9638507",
    upca: "03600029145",
    itf14: "1234567890123",
  } as const;

  for (const format of BARCODE_FORMATS) {
    const text = normalizeBarcode(format, samples[format]);
    const svg = bwipjs.toSVG(barcodeRenderOptions(format, text, {
      foreground: "#0f172a",
      background: "#ffffff",
      includeText: true,
      scale: 2,
      height: 10,
    }));
    assert.equal(barcodeEncoder(format), format);
    assert.match(svg, /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.ok(svg.length > 500);
  }
});

test("parseBarcodeLabelRows parses CSV labels and reports row errors", () => {
  const { rows, overflowCount } = parseBarcodeLabelRows("\"Blue, mug\",TOOLCONV-MUG-001\nBad,!bad", "code39", 10);
  assert.equal(overflowCount, 0);
  assert.equal(rows[0].name, "Blue, mug");
  assert.equal(rows[0].encoded, "TOOLCONV-MUG-001");
  assert.match(rows[1].error ?? "", /Code 39/);
});

test("parseBarcodeLabelRows reports overflow", () => {
  const input = Array.from({ length: 3 }, (_, index) => `Label ${index},TOOLCONV-${index}`).join("\n");
  const { rows, overflowCount } = parseBarcodeLabelRows(input, "code128", 2);
  assert.equal(rows.length, 2);
  assert.equal(overflowCount, 1);
});

test("parseBulkQrInput validates CSV rows and skips headers", () => {
  const rows = parseBulkQrInput("name,url\nHome,https://toolconv.com\nBad,ftp://example.com\nMissing,example", 10);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].valid, true);
  assert.equal(rows[0].url, "https://toolconv.com/");
  assert.equal(rows[1].valid, false);
  assert.match(rows[1].error ?? "", /HTTP/);
  assert.equal(rows[2].valid, false);
  assert.match(rows[2].error ?? "", /complete URL/);
});

test("parseBulkQrInput enforces limit and safe filenames", () => {
  const rows = parseBulkQrInput("https://a.com\nhttps://b.com\nhttps://c.com", 2);
  assert.equal(rows.length, 3);
  assert.equal(rows[2].valid, false);
  assert.match(rows[2].error ?? "", /Batch limit/);
  assert.equal(safeQrFilename("Store / North", 0), "001-Store-North.svg");
  assert.equal(safeQrFilename("***", 9, "png"), "010-qr-code.png");
});

test("parseBulkQrInput handles UTF-8 BOM, Chinese headers, and bulk PNG sizes", () => {
  assert.deepEqual(BULK_QR_PNG_SIZES, [512, 1024]);
  const bomCsv = "\uFEFF名称,链接\n官网,https://toolconv.com\n\"Docs, main\",https://example.com/docs\n";
  const normalized = normalizeBulkQrFileContent(bomCsv);
  assert.ok(!normalized.startsWith("\uFEFF"));
  const rows = parseBulkQrInput(bomCsv, 10);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].valid, true);
  assert.equal(rows[0].name, "官网");
  assert.equal(rows[1].valid, true);
  assert.equal(rows[1].name, "Docs, main");
});

test("classifyQrPayload identifies common decoded payloads", () => {
  assert.deepEqual(classifyQrPayload("https://toolconv.com"), { kind: "url", label: "Website URL" });
  assert.equal(classifyQrPayload("WIFI:T:WPA;S:Guest;;").kind, "wifi");
  assert.equal(classifyQrPayload("BEGIN:VCARD\nFN:A\nEND:VCARD").kind, "vcard");
  assert.equal(classifyQrPayload("hello").kind, "text");
});
