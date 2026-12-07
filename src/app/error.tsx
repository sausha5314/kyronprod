'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Kyron Productions runtime error:', error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '32px 24px',
        background: 'var(--bg)',
        color: 'var(--ink)',
      }}
    >
      <div
        style={{
          maxWidth: '520px',
          width: '100%',
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: '26px',
          padding: '36px 32px',
          boxShadow: 'var(--shadow-card)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            font: '500 11px var(--font-mono-plex)',
            letterSpacing: '0.14em',
            color: 'var(--violet)',
          }}
        >
          STUDIO INTERRUPTED · KYRON PRODUCTIONS
        </div>
        <h1
          style={{
            fontSize: 'clamp(28px, 4vw, 38px)',
            fontWeight: 600,
            letterSpacing: '-0.03em',
            lineHeight: 1.08,
          }}
        >
          Something slipped <em>off-script.</em>
        </h1>
        <p style={{ fontSize: '15px', lineHeight: 1.6, color: 'var(--mid)' }}>
          Our studio showcase hit a temporary hiccup. Retry rendering this view or jump back to the home stage.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '6px' }}>
          <button
            type="button"
            onClick={() => reset()}
            className="lp-btn-pri"
          >
            Try Again
          </button>
          <Link href="/" className="lp-btn-sec">
            Back to Studio Showcase →
          </Link>
        </div>
      </div>
    </main>
  );
}
