import fs from 'node:fs';
import path from 'node:path';
import { ImageIcon } from 'lucide-react';

// A screenshot slot for a widget page. It shows /showcase/<name>.png when
// that file is in docs-site/public/showcase, and a framed placeholder until
// then. The check runs on the server at build time, so a missing file costs
// no request. See .assets/SHOWCASE-BRIEF.md for what each image should show.
export function Shot({ name, alt }: { name: string; alt: string }) {
  const file = path.join(process.cwd(), 'public', 'showcase', `${name}.png`);
  if (fs.existsSync(file)) {
    return (
      <span className="doc-shot doc-shot-filled">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/showcase/${name}.png`} alt={alt} loading="lazy" />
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
