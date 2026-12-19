import assert from "node:assert/strict";
import test from "node:test";
import { detectDevice, deviceFor } from "../src/app/download/platform.ts";

const win = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";

test("prefer the OS bitness over a reduced Windows user agent", () => {
  assert.equal(deviceFor(win, 0, { architecture: "x86", bitness: "64" }), "windows");
  assert.equal(deviceFor(win, 0, { architecture: "x86", bitness: "32" }), "win32");
  assert.equal(deviceFor(win, 0, { bitness: "32", wow64: true }), "windows");
  assert.equal(deviceFor("Windows NT 10.0; WOW64", 0), "windows");
  assert.equal(deviceFor(win, 0, { architecture: "arm", bitness: "64" }), "arm");
  assert.equal(deviceFor("Windows NT 10.0", 0), "unknown");
});

test("the Macintosh token alone cannot establish an Intel Mac", () => {
  assert.equal(deviceFor(mac, 0), "mac");
  assert.equal(deviceFor(mac, 0, { architecture: "arm" }), "mac");
  assert.equal(deviceFor(mac, 0, { architecture: "x86" }), "intel");
  assert.equal(deviceFor(mac, 5), "mobile");
});

test("mobile and unsupported operating systems have no automatic installer", () => {
  for (const ua of ["iPhone", "Android", "Windows Phone", "iPad"]) {
    assert.equal(deviceFor(ua, 0), "mobile");
  }
  assert.equal(deviceFor("Linux x86_64", 0), "unsupported");
  assert.equal(deviceFor("", 0), "unknown");
});

test("denied hints preserve the browser fallback", async () => {
  const device = await detectDevice({
    userAgent: win, maxTouchPoints: 0,
    userAgentData: { platform: "Windows", getHighEntropyValues: async () => { throw new Error("denied"); } },
  });
  assert.equal(device, "windows");
});
