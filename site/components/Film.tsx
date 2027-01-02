'use client';
import { useEffect, useRef, useState } from 'react';

/** A silent loop, with an upright cut for phones. It runs only while it can be seen, and not at all for people who ask for less motion, unless they press play. */
export function Film({ name, alt, eager }: { name: string; alt: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null), wish = useRef<boolean | null>(null), [runs, setRuns] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && (wish.current ?? !still.matches)) v.play().catch(() => {});
      else v.pause();
    }, { threshold: .05 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    wish.current = v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  return (
    <>
      <video ref={ref} muted loop playsInline preload={eager ? 'auto' : 'none'} poster={`/film/${name}.jpg`} aria-label={alt} onPlay={() => setRuns(true)} onPause={() => setRuns(false)}>
        {['-tall', ''].map(cut => [['webm', 'video/webm; codecs="av01.0.08M.08"'], ['mp4', 'video/mp4']].map(([end, type]) => (
          <source key={cut + end} src={`/film/${name}${cut}.${end}`} type={type} media={cut ? '(max-width: 760px) and (orientation: portrait)' : undefined} />
        )))}
      </video>
      <button type="button" className="hold" onClick={toggle} aria-label={runs ? 'Pause the film' : 'Play the film'}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{runs ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}</svg>
      </button>
    </>
  );
}
