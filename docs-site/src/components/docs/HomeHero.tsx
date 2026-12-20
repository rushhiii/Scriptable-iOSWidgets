'use client';

import { useEffect, useRef, useState } from 'react';

// The docs home hero: a wall of the widgets with the title through the
// middle. The wall is an image per theme (public/overview/wall-*.webp, drawn
// from the playground widgets); the title is real text. The wall glides in
// once it has loaded, so it never arrives in pieces.
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const figure = ref.current;
    if (!figure) return;
    const shown = [...figure.querySelectorAll('img')].find((img) => img.offsetParent !== null);
    const done = () => setReady(true);
    if (!shown || shown.complete) {
      const frame = requestAnimationFrame(done);
      return () => cancelAnimationFrame(frame);
    }
    shown.addEventListener('load', done, { once: true });
    shown.addEventListener('error', done, { once: true });
    const fallback = window.setTimeout(done, 1500);
    return () => {
      window.clearTimeout(fallback);
      shown.removeEventListener('load', done);
      shown.removeEventListener('error', done);
    };
  }, []);

  return (
    <figure ref={ref} className="doc-page-banner-shell home-hero" data-ready={ready ? '' : undefined}>
      <div className="home-hero-wall">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="home-hero-img home-hero-dark"
          src="/overview/wall-dark.webp"
          alt="A wall of the widgets in this collection, in light and dark"
          width={2400}
          height={800}
          fetchPriority="high"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="home-hero-img home-hero-light"
          src="/overview/wall-light.webp"
          alt="A wall of the widgets in this collection, in light and dark"
          width={2400}
          height={800}
          loading="lazy"
        />
      </div>
      <figcaption className="home-hero-title">
        <span>Scriptable iOS Widgets</span>
      </figcaption>
    </figure>
  );
}
