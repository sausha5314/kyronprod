'use client';

import { useStudioUI } from '@/components/providers/StudioUIProvider';

export function GalleryLightbox() {
  const { lightboxElsRef, enquireAboutFilm } = useStudioUI();

  return (
    <div
      ref={el => {
        lightboxElsRef.current.root = el;
      }}
      id="kpLightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kpLightboxTitle"
      aria-hidden="true"
    >
      <div className="kp-lb-card">
        <div className="kp-lb-media">
          <video
            ref={el => {
              lightboxElsRef.current.video = el;
            }}
            id="kpLightboxVideo"
            muted
            loop
            playsInline
            controls
            crossOrigin="anonymous"
          />
        </div>
        <div className="kp-lb-body">
          <div className="kp-lb-top">
            <div>
              <h3
                ref={el => {
                  lightboxElsRef.current.title = el;
                }}
                id="kpLightboxTitle"
              >
                Studio Film
              </h3>
              <div
                ref={el => {
                  lightboxElsRef.current.meta = el;
                }}
                id="kpLightboxMeta"
              >
                Motion, 2026
              </div>
            </div>
            <button
              ref={el => {
                lightboxElsRef.current.closeBtn = el;
              }}
              type="button"
              className="kp-ov-close"
              id="kpLightboxCloseBtn"
            >
              Close ×
            </button>
          </div>
          <p
            ref={el => {
              lightboxElsRef.current.desc = el;
            }}
            id="kpLightboxDesc"
          />
          <div className="kp-lb-actions">
            <span
              style={{
                font: '400 11.5px var(--font-mono-plex)',
                color: 'var(--mid)',
              }}
            >
              16:9 Studio Film · Kyron Productions
            </span>
            <button
              ref={el => {
                lightboxElsRef.current.enquireBtn = el;
              }}
              type="button"
              className="kp-lb-req"
              id="kpLightboxEnquireBtn"
              onClick={() => {
                const win = window as unknown as {
                  __kpGallery?: { closeLightbox?: () => void; collapseZoom?: () => void };
                };
                win.__kpGallery?.closeLightbox?.();
                win.__kpGallery?.collapseZoom?.();
                enquireAboutFilm(
                  lightboxElsRef.current.title?.textContent || 'Featured Studio Film',
                );
              }}
            >
              Request Similar Film →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
