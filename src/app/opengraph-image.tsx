import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background:
            'radial-gradient(circle at 82% 18%, rgba(136, 73, 238, 0.22) 0%, rgba(245, 243, 250, 0.96) 58%, #f5f3fa 100%)',
          color: '#221a33',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#221a33',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 700,
            }}
          >
            K
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', fontSize: '26px', fontWeight: 600, letterSpacing: '-0.02em' }}>
            <span>Kyron</span>
            <span style={{ color: '#8849ee', fontStyle: 'italic' }}>Productions</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '880px' }}>
          <div
            style={{
              fontSize: '18px',
              letterSpacing: '0.16em',
              color: '#8849ee',
              fontWeight: 600,
            }}
          >
            BHILAI · RAIPUR · CHHATTISGARH
          </div>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.035em',
            }}
          >
            We grow brands through film, strategy, and weekly shipping.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(34, 26, 51, 0.14)',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#635878',
          }}
        >
          <span>Performance Ads · Reels &amp; Short-Form · SEO · Brand Systems</span>
          <span style={{ color: '#8849ee', fontWeight: 600 }}>Free Brand Audit</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
