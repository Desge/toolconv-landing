import assert from "node:assert/strict";
import test from "node:test";
import { RequestBodyTooLargeError, readLimitedRequestBody } from "./request-body";

function streamRequest(chunks: Uint8Array[], headers: Record<string, string> = {}) {
  let index = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (index < chunks.length) controller.enqueue(chunks[index++]);
      else controller.close();
    },
  });
  return new Request("http://localhost/test", {
    method: "POST",
    headers,
    body: stream,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
}

test("readLimitedRequestBody reads bodies within the limit and decodes split UTF-8 chunks", async () => {
  const text = "你好，ToolConv";
  const bytes = new TextEncoder().encode(text);
  const chunks = [bytes.slice(0, 1), bytes.slice(1, 4), bytes.slice(4)];
  const body = await readLimitedRequestBody(streamRequest(chunks), bytes.byteLength);
  assert.equal(body, text);

  const exact = await readLimitedRequestBody(new Request("http://localhost/test", { method: "POST", body: "1234567890" }), 10);
  assert.equal(exact, "1234567890");
});

test("readLimitedRequestBody rejects declared oversized bodies without reading the stream", async () => {
  let readerRequested = false;
  let cancelled = false;
  const fakeRequest = {
    headers: new Headers({ "content-length": "2048" }),
    body: {
      getReader() {
        readerRequested = true;
        throw new Error("should not read body");
      },
      cancel() {
        cancelled = true;
        return Promise.resolve();
      },
    },
  } as unknown as Request;

  await assert.rejects(readLimitedRequestBody(fakeRequest, 1024), RequestBodyTooLargeError);
  assert.equal(readerRequested, false);
  assert.equal(cancelled, true);
});

test("readLimitedRequestBody stops streaming once the accumulated bytes exceed the limit", async () => {
  const encoder = new TextEncoder();
  const request = streamRequest([encoder.encode("12345"), encoder.encode("678901")]);
  await assert.rejects(readLimitedRequestBody(request, 10), RequestBodyTooLargeError);

  const invalidLength = await readLimitedRequestBody(streamRequest([encoder.encode("abc")], { "content-length": "not-a-number" }), 10);
  assert.equal(invalidLength, "abc");
});
