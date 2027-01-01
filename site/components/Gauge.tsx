'use client';
import { useEffect, useRef } from 'react';

/** The depth gauge. Each section carries data-depth; between two of them the needle runs evenly with the page. */
export function Gauge() {
  const box = useRef<HTMLDivElement>(null), read = useRef<HTMLSpanElement>(null), tape = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let marks: { y: number; d: number }[] = [], asked = 0;
    const measure = () => {
      marks = [...document.querySelectorAll<HTMLElement>('[data-depth]')].map(e => ({ y: e.getBoundingClientRect().top + scrollY, d: Number(e.dataset.depth) }));
      marks.push({ y: document.documentElement.scrollHeight - innerHeight / 2, d: marks.at(-1)?.d ?? 0 });
      draw();
    };
    const draw = () => {
      asked = 0;
      const y = scrollY + innerHeight * .5;
      let d = 0;
      for (let i = 0; i < marks.length - 1; i++) {
        const a = marks[i], b = marks[i + 1];
        if (y >= a.y) d = a.d + (b.d - a.d) * Math.min(1, (y - a.y) / Math.max(1, b.y - a.y));
      }
      // at the very top the eye is at the surface
      d *= Math.min(1, scrollY / (innerHeight * .5));
      if (read.current) read.current.textContent = String(Math.round(d));
      if (tape.current) tape.current.style.transform = `translateY(${-d * 8}px)`;
      box.current?.classList.toggle('on', scrollY > innerHeight * .35);
    };
    const ask = () => { asked ||= requestAnimationFrame(draw); };
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener('scroll', ask, { passive: true });
    measure();
    return () => { sizes.disconnect(); removeEventListener('scroll', ask); cancelAnimationFrame(asked); };
  }, []);
  return (
    <div className="gauge" ref={box} aria-hidden="true">
      <div className="tape"><div ref={tape}>
        {Array.from({ length: 25 }, (_, i) => <i key={i} style={{ top: i * 80 }}>{i * 10}</i>)}
      </div></div>
      <p><span ref={read}>0</span> m</p>
    </div>
  );
}
