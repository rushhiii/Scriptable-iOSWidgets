import fs from 'node:fs';
import path from 'node:path';
import { ImageIcon } from 'lucide-react';

// A screenshot slot for a widget page. It shows the first image found in
// docs-site/public/showcase: <name>.png (a designed showcase, see
// .assets/SHOWCASE-BRIEF.md), then <name>.webp (the README banner: small and
// medium on a wallpaper, 1600 × 704). Until one exists it shows a framed
// placeholder. The check runs on the server at build time, so a missing file
// costs no request.
const SOURCES = [
  { ext: 'png', width: 2400, height: 1350 },
  { ext: 'webp', width: 1600, height: 704 },
];

export function Shot({ name, alt }: { name: string; alt: string }) {
  const found = SOURCES.find(({ ext }) =>
    fs.existsSync(path.join(process.cwd(), 'public', 'showcase', `${name}.${ext}`))
  );
  if (found) {
    return (
      <span className="doc-shot doc-shot-filled">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/showcase/${name}.${found.ext}`}
          alt={alt}
          width={found.width}
          height={found.height}
          fetchPriority="high"
        />
      </span>
    );
  }
  return (
    <span className="doc-shot" role="group" aria-label={alt}>
      <ImageIcon size={22} strokeWidth={1.6} aria-hidden="true" />
      <strong>{alt}</strong>
      <span className="doc-shot-note">New screenshots of this widget are on the way. Until then, try it in the playground.</span>
      {process.env.NODE_ENV !== 'production' ? <code>public/showcase/{name}.png · 2400 × 1350</code> : null}
    </span>
  );
}
