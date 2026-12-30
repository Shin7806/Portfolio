import { useEffect, useRef, type CSSProperties } from 'react';

/** Words that drift into place, one after another, the first time they come on screen. For a page's biggest lines only. */
export function Settle({ children }: { children: string }) {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => { const node = line.current!, watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { node.dataset.on = ''; watch.disconnect(); } }, { threshold: 0.3 }); watch.observe(node); return () => watch.disconnect(); }, []);
  return <span ref={line} className="settle">{children.split(' ').map((word, i) => <span key={i}>{i > 0 && ' '}<span style={{ '--i': i } as CSSProperties}>{word}</span></span>)}</span>;
}
