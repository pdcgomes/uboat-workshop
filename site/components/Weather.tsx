'use client';
import Image from 'next/image';
import { useState } from 'react';
import { weather } from '@/lib/content';

/** One boat, one camera, six kinds of weather. A picture is fetched when it is first pointed at or chosen. */
export function Weather() {
  const [at, setAt] = useState(3), [seen, setSeen] = useState([3]);
  const load = (i: number) => setSeen(s => s.includes(i) ? s : [...s, i]);
  return (
    <section className="weather">
      {weather.map((w, i) => seen.includes(i) && (
        <Image key={w.id} src={`/img/sea-${w.id}.jpg`} alt={i === at ? `The submarine at sea. ${w.name}.` : ''} aria-hidden={i !== at} fill sizes="100vw" quality={85} className={i === at ? 'on' : ''} />
      ))}
      <div className="in">
        <h2>Pick the weather</h2>
        <div role="group" aria-label="Weather">
          {weather.map((w, i) => <button key={w.id} type="button" aria-pressed={i === at} onPointerEnter={() => load(i)} onClick={() => { load(i); setAt(i); }}>{w.name}</button>)}
        </div>
      </div>
    </section>
  );
}
