export type Platform = "mac" | "windows";
export type Device = Platform | "mobile" | "unsupported" | "unknown" | "win32" | "intel" | "arm";

type Hints = {
  platform?: string;
  mobile?: boolean;
  architecture?: string;
  bitness?: string;
  wow64?: boolean;
};

type Browser = Pick<Navigator, "userAgent" | "maxTouchPoints"> & {
  userAgentData?: Hints & {
    getHighEntropyValues?: (keys: string[]) => Promise<Hints>;
  };
};

export function deviceFor(ua: string, touches: number, hints: Hints = {}): Device {
  if (hints.mobile || /Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(ua)
    || (touches > 1 && /Macintosh/i.test(ua))) return "mobile";

  const os = hints.platform || ua;
  if (/Windows/i.test(os)) {
    if (/arm|aarch/i.test(hints.architecture || "") || /\b(?:arm64|aarch64)\b/i.test(ua)) return "arm";
    // A 32-bit browser on a 64-bit Windows installation can report WOW64.
    if (hints.wow64 || /\bWOW64\b/i.test(ua)) return "windows";
    if (hints.bitness === "32" || /\b(?:i[3-6]86|Win32|x86)\b(?![_-]64)/i.test(ua)) return "win32";
    if (hints.bitness === "64" && hints.architecture === "x86") return "windows";
    return /\b(?:Win64|x64|amd64|x86_64)\b/i.test(ua) ? "windows" : "unknown";
  }
  // Safari reports "Intel Mac OS X" even on Apple silicon.
  if (/macOS|Macintosh|Mac OS X/i.test(os)) {
    if (hints.architecture === "x86") return "intel";
    return "mac";
  }
  return /Linux|CrOS|Chrome OS/i.test(os) ? "unsupported" : "unknown";
}

export async function detectDevice(browser: Browser): Promise<Device> {
  const data = browser.userAgentData;
  let hints: Hints = { platform: data?.platform, mobile: data?.mobile };
  if (data?.getHighEntropyValues && /Windows|macOS/i.test(data.platform ?? "")) {
    try {
      const extra = await data.getHighEntropyValues(["architecture", "bitness", "wow64"]);
      hints = { ...hints, ...extra };
    } catch {
      // A browser may decline hints. Keep the platform choices accessible.
    }
  }
  return deviceFor(browser.userAgent, browser.maxTouchPoints, hints);
}
