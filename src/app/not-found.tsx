import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '32px 20px',
        background: 'radial-gradient(68% 68% at 50% 35%, #ffffff 0%, #f5f3fa 64%, #ebe4f8 100%)',
        color: 'var(--ink)',
      }}
    >
      <div
        style={{
          maxWidth: '520px',
          width: '100%',
          background: 'rgba(255,255,255,0.92)',
          border: '1px solid var(--violet-line)',
          borderRadius: '26px',
          padding: '40px 32px',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          textAlign: 'center',
          alignItems: 'center',
        }}
      >
        <div className="lp-kicker" style={{ marginBottom: 0 }}>
          404 · SCENE NOT FOUND
        </div>
        <h1 className="lp-h2" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
          This reel isn&apos;t on our <em>timeline.</em>
        </h1>
        <p className="lp-lead" style={{ fontSize: '15px' }}>
          The page you requested has moved or does not exist. Return to the Kyron Productions showcase and studio deck.
        </p>
        <Link
          href="/"
          className="lp-btn-pri"
          style={{ textDecoration: 'none', marginTop: '8px', display: 'inline-block' }}
        >
          RETURN TO STUDIO →
        </Link>
      </div>
    </main>
  );
}
