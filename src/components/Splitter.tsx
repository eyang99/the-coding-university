import { useEffect, useRef, useState } from 'react';

interface Props {
  direction: 'horizontal' | 'vertical';
  initial?: number;
  min?: number;
  max?: number;
  children: [React.ReactNode, React.ReactNode];
}

export function Split({ direction, initial = 50, min = 15, max = 85, children }: Props) {
  const [pct, setPct] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const raw =
        direction === 'horizontal'
          ? ((e.clientX - rect.left) / rect.width) * 100
          : ((e.clientY - rect.top) / rect.height) * 100;
      setPct(Math.min(max, Math.max(min, raw)));
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [dragging, direction, min, max]);

  const style =
    direction === 'horizontal'
      ? { gridTemplateColumns: `${pct}% 4px ${100 - pct}%` }
      : { gridTemplateRows: `${pct}% 4px ${100 - pct}%` };

  return (
    <div ref={containerRef} className={`split ${direction}`} style={style}>
      <div className="pane">{children[0]}</div>
      <div
        className={`splitter ${dragging ? 'dragging' : ''}`}
        onMouseDown={() => setDragging(true)}
      />
      <div className="pane">{children[1]}</div>
    </div>
  );
}
