"use client";

import { useEffect, useRef, useState } from "react";
import { detectDevice, type Device, type Platform } from "./platform";
import styles from "./download.module.css";

const downloads = {
  mac: { title: "Mac", detail: "Apple silicon · macOS 13+ · 347 MB", format: "DMG" },
  windows: { title: "Windows", detail: "Windows x64 · Unsigned preview · 384 MB", format: "ZIP" },
};

const notes = {
  mobile: "Open this page on your Mac or PC to install Ritual.",
  unsupported: "Ritual is available for Mac and Windows.",
  win32: "This Windows installer requires a 64-bit PC.",
  intel: "Ritual for Mac requires an Apple silicon chip.",
  arm: "This preview is built for x64 PCs. Windows on Arm is untested.",
  unknown: "Apple silicon Mac or Windows x64",
};

function PlatformIcon({ platform }: { platform: Platform }) {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
      {platform === "mac" ? (
        <path d="M17.06 1.1c.12 1.42-.54 2.81-1.39 3.81-.9 1.05-2.36 1.88-3.75 1.76-.17-1.34.51-2.79 1.36-3.74.93-1.07 2.48-1.83 3.78-1.83ZM20.92 8.46c-2.79 1.71-2.81 6.04.63 7.64-.45 1.32-1.07 2.58-1.88 3.78-1.06 1.57-2.18 3.12-3.91 3.16-1.69.03-2.22-1-4.15-1-1.92 0-2.54.96-4.1 1.03-1.68.06-2.98-1.69-4.04-3.25C1.31 16.66-.34 10.86 1.9 7.99c1.13-1.48 2.73-2.27 4.48-2.31 1.62-.03 3.15 1.12 4.14 1.12.99 0 2.85-1.4 4.79-1.19 2 .1 3.98.86 5.61 2.85Z" transform="translate(1 0)"/>
      ) : <path d="M2 2h9.4v9.4H2zm10.6 0H22v9.4h-9.4zM2 12.6h9.4V22H2zm10.6 0H22V22h-9.4z" />}
    </svg>
  );
}

function Arrow() {
  return <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 2.5v10m-4-4 4 4 4-4M3 13v2.5c0 .83.67 1.5 1.5 1.5h11c.83 0 1.5-.67 1.5-1.5V13" />
  </svg>;
}

export function DownloadControls() {
  const [device, setDevice] = useState<Device>("unknown");
  const [message, setMessage] = useState("");
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    let mounted = true;
    void detectDevice(navigator).then(value => {
      if (mounted) {
        setDevice(value);
        if (new URLSearchParams(location.search).has("unavailable"))
          setMessage("Download unavailable. Try again or contact us below.");
      }
    });
    const close = (event: PointerEvent) => {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => { mounted = false; document.removeEventListener("pointerdown", close); };
  }, []);

  const platform = device === "windows" || device === "mac" ? device : null;
  function start(target: Platform) {
    if (menu.current) menu.current.open = false;
    setMessage(target === "mac"
      ? "Open the DMG, then drag Ritual into Applications."
      : "Extract the entire ZIP, then open Ritual.exe. Windows may show a security warning.");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText("https://madeinritual.com/download");
      setMessage("Link copied. Open it on your desktop.");
    } catch {
      setMessage("Copy this link: madeinritual.com/download");
    }
  }

  return (
    <div className={styles.controls}>
      <div className={styles.actions}>
        {platform && <a className={styles.primary} href={`/download/${platform}`} onClick={() => start(platform)}>
          <PlatformIcon platform={platform} /> Download for {downloads[platform].title}
          <span className={styles.arrow}><Arrow /></span>
        </a>}
        {device === "mobile" && <button type="button" className={styles.primary} onClick={copy}>
          Copy download link
          <span className={styles.arrow}><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="6" y="6" width="10" height="10" rx="2" /><path d="M11.5 3.5A2 2 0 0 0 9.6 2H4a2 2 0 0 0-2 2v5.6a2 2 0 0 0 1.5 1.9" />
          </svg></span>
        </button>}
        <details className={styles.chooser} ref={menu}
          onKeyDown={event => {
            if (event.key === "Escape" && menu.current?.open) {
              menu.current.open = false;
              menu.current.querySelector("summary")?.focus();
            }
          }}
          onBlur={event => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
          <summary className={platform || device === "mobile" ? styles.secondary : styles.primary}>
            {platform || device === "mobile" ? "All downloads" : "Choose your platform"}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </summary>
          <div className={styles.choices}>
            {(["mac", "windows"] as const).map(key => (
              <a key={key} href={`/download/${key}`} onClick={() => start(key)}>
                <PlatformIcon platform={key} />
                <span>Ritual for {downloads[key].title}
                  <small>{key === "mac" ? "Apple silicon · macOS 13+" : "x64 · Unsigned preview"} · {downloads[key].format}</small>
                </span>
                <Arrow />
              </a>
            ))}
          </div>
        </details>
      </div>
      <p className={styles.note} aria-live="polite">{message || (device === "windows" || device === "mac" ? downloads[device].detail : notes[device])}</p>
    </div>
  );
}
