'use client';
import Image from 'next/image';
import { useState } from 'react';
import { conditions } from '@/lib/content';

/** One camera, one boat, six conditions. */
export function SameSea() {
  const [at, setAt] = useState(0), [seen, setSeen] = useState([0]);
  const go = (i: number) => { setSeen(s => s.includes(i) ? s : [...s, i]); setAt(i); };
  return (
    <div className="same">
      <div className="stack">
        {conditions.map((c, i) => seen.includes(i) && (
          <Image key={c.id} src={`/img/sea-${c.id}.jpg`} alt={i === at ? `The boat in this sea: ${c.name}` : ''} aria-hidden={i !== at} fill sizes="100vw" quality={85} className={i === at ? 'on' : ''} />
        ))}
      </div>
      <div className="wide choose">
        <div role="group" aria-label="Sea and light">
          {conditions.map((c, i) => <button key={c.id} type="button" aria-pressed={i === at} onPointerEnter={() => setSeen(s => s.includes(i) ? s : [...s, i])} onClick={() => go(i)}>{c.name}</button>)}
        </div>
        <p aria-live="polite">{conditions[at].text}</p>
      </div>
    </div>
  );
}
