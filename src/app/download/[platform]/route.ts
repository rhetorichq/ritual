const endpoint = "https://mjcbujgpralepgjhualw.supabase.co/functions/v1/ritual-desktop-download";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

async function installer(request: Request, context: { params: Promise<{ platform: string }> }) {
  const { platform } = await context.params;
  if (platform !== "mac" && platform !== "windows") return new Response(null, { status: 404, headers });
  try {
    // Keep installer bytes off the website's server. Never cache a temporary URL.
    const result = await fetch(`${endpoint}/${platform}`, {
      method: request.method, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    const location = result.headers.get("location");
    if (result.status === 307 && location) {
      const url = new URL(location);
      if (url.protocol === "https:" && /^[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(url.host) &&
          !url.username && !url.password && url.pathname.startsWith(platform === "mac" ? "/ritual-beta-releases/darwin-arm64/" : "/ritual-beta-releases/windows-x64/")) {
        return new Response(null, { status: 307, headers: { ...headers, Location: location } });
      }
    }
  } catch {
    // Bring people back to the download options if storage is unavailable.
  }
  if (request.method === "HEAD") return new Response(null, { status: 503, headers });
  return new Response(null, { status: 303, headers: { ...headers, Location: "/download?unavailable=1" } });
}

export { installer as GET, installer as HEAD };
