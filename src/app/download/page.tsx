import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadControls } from "./download-controls";
import styles from "./download.module.css";

const title = "Download Ritual for Mac and Windows";
const description = "Bring your ideas, research and scripts together in Ritual for desktop.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/download" },
  robots: { index: false, follow: false },
  openGraph: {
    title, description, siteName: "Ritual", url: "/download", type: "website",
    images: [{ url: "/ritual-desktop.png", width: 1254, height: 1254, alt: "Ritual for desktop" }],
  },
  twitter: { card: "summary", title, description, images: ["/ritual-desktop.png"] },
};

export default function DownloadPage() {
  return (
    <div className={`site-shell ${styles.page}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Ritual home">ritual<span aria-hidden="true">.</span></Link>
        <a className={styles.web} href="https://app.madeinritual.com/">
          Open web app
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.45" />
          </svg>
        </a>
      </header>
      <main id="main" className={styles.hero}>
        <div className={styles.copy}>
          <p className={styles.edition}><span className="status-dot" aria-hidden="true" /> DESKTOP APP</p>
          <h1>Download<br /><em>Ritual.</em></h1>
          <DownloadControls />
        </div>
        <div className={styles.art} aria-hidden="true">
          <Image src="/ritual-desktop.png" width={1254} height={1254} unoptimized
            alt="" preload draggable={false} />
        </div>
      </main>
      <footer className="site-footer">
        <span>Made by <a href="https://rhetoric.so">Rhetoric</a></span>
        <nav aria-label="Legal">
          <a href="/privacy.html">Privacy Policy</a>
          <a href="/terms.html">Terms of Service</a>
        </nav>
        <a href="mailto:contact@rhetoric.so">contact@rhetoric.so</a>
      </footer>
    </div>
  );
}
