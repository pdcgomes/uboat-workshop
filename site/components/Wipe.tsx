'use client';
import Image from 'next/image';
import { useState } from 'react';

/** The whole hull on one side of the line, the opened one on the other. A range input does the work, so keys and touch come free. */
export function Wipe() {
  const [x, setX] = useState(46);
  return (
    <div className="wipe" style={{ '--x': `${x}%` } as React.CSSProperties}>
      <Image src="/img/side-cut.jpg" alt="The boat cut open along its length, with every room visible" fill sizes="(max-width: 1300px) 100vw, 1300px" quality={85} />
      <div className="over"><Image src="/img/side-whole.jpg" alt="The same boat with its hull closed" fill sizes="(max-width: 1300px) 100vw, 1300px" quality={85} /></div>
      <b aria-hidden="true" />
      <input type="range" min={0} max={100} step={.5} value={x} onChange={e => setX(Number(e.target.value))} aria-label="Open the hull" />
    </div>
  );
}
