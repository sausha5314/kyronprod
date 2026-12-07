'use client';

import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function ScrollProgressBar() {
  const { pageProgress } = useStudioUI();
  const pct = Math.round(pageProgress * 100);

  return (
    <div
      id="scrollBar"
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div
        id="scrollFill"
        style={{ transform: `scaleX(${pageProgress})` }}
      />
    </div>
  );
}
