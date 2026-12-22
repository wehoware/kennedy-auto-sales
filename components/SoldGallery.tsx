"use client";

import { useState, useEffect, useRef } from "react";

export default function SoldGallery({ images, title }: { images: string[]; title: string }) {
  const [activeImg, setActiveImg] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const lightboxRef = useRef<HTMLDivElement>(null);
  const count = images.length;

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
      else if (e.key === "ArrowLeft" && count > 1) setActiveImg((i) => (i - 1 + count) % count);
      else if (e.key === "ArrowRight" && count > 1) setActiveImg((i) => (i + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [modalOpen, count]);

  useEffect(() => {
    if (!modalOpen) return;
    const el = lightboxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const img = el.querySelector("img");
      if (img) {
        const rect = img.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setZoomOrigin(`${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`);
      }
      setZoom((z) => Math.min(4, Math.max(1, z + (e.deltaY < 0 ? 0.25 : -0.25))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [modalOpen]);

  useEffect(() => {
    setZoom(1);
    setZoomOrigin("50% 50%");
  }, [modalOpen, activeImg]);

  const lastTapRef = useRef(0);
  const onLightboxTap = (e: React.MouseEvent) => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      const target = e.currentTarget as HTMLImageElement;
      const rect = target.getBoundingClientRect();
      setZoomOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
      setZoom((z) => (z > 1 ? 1 : 2));
    }
    lastTapRef.current = now;
  };

  if (!count) {
    return (
      <div className="car-detail-gallery">
        <div className="car-detail-main-img sold-detail-noimg">
          <svg width="120" height="64" viewBox="0 0 72 40" fill="none" aria-hidden="true">
            <path
              d="M6 30V22c0-2 1-3.5 3-4l7-1.5L22 9c1-1.8 2.5-3 4.5-3h17c2.2 0 4.2 1.2 5.5 3l5.5 7.5 8 2c1.8.5 3 2 3 4v7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="31" r="5" stroke="currentColor" strokeWidth="2" />
            <circle cx="52" cy="31" r="5" stroke="currentColor" strokeWidth="2" />
            <path d="M25 31h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="sold-detail-noimg-note">Photos no longer available</span>
          <span className="sold-stamp sold-stamp-detail">SOLD</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="car-detail-gallery">
        <div className="car-detail-main-img">
          <img
            src={images[activeImg]}
            alt={`${title} - Image ${activeImg + 1}`}
            fetchPriority="high"
            decoding="async"
            onClick={() => setModalOpen(true)}
          />
          <span className="sold-stamp sold-stamp-detail">SOLD</span>
          {count > 1 && (
            <>
              <button
                type="button"
                className="car-detail-arrow car-detail-arrow-prev"
                aria-label="Previous image"
                onClick={() => setActiveImg((i) => (i - 1 + count) % count)}
              >
                ‹
              </button>
              <button
                type="button"
                className="car-detail-arrow car-detail-arrow-next"
                aria-label="Next image"
                onClick={() => setActiveImg((i) => (i + 1) % count)}
              >
                ›
              </button>
            </>
          )}
          <button
            type="button"
            className="car-detail-expand"
            aria-label="View fullscreen"
            onClick={() => setModalOpen(true)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
            Full View
          </button>
        </div>
        {count > 1 && (
          <div className="car-detail-thumbs">
            {images.map((img, i) => (
              <button
                key={i}
                className={`car-detail-thumb ${i === activeImg ? "active" : ""}`}
                onClick={() => setActiveImg(i)}
              >
                <img src={img} alt={`${title} - Image ${i + 1}`} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="car-lightbox" ref={lightboxRef} onClick={() => setModalOpen(false)}>
          <button
            type="button"
            className="car-lightbox-close"
            aria-label="Close full view"
            onClick={() => setModalOpen(false)}
          >
            ×
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                className="car-detail-arrow car-detail-arrow-prev"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImg((i) => (i - 1 + count) % count);
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className="car-detail-arrow car-detail-arrow-next"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImg((i) => (i + 1) % count);
                }}
              >
                ›
              </button>
            </>
          )}
          <img
            src={images[activeImg]}
            alt={`${title} - Image ${activeImg + 1}`}
            className={zoom > 1 ? "zoomed" : undefined}
            style={{ transform: `scale(${zoom})`, transformOrigin: zoomOrigin }}
            onClick={(e) => { e.stopPropagation(); onLightboxTap(e); }}
            draggable={false}
          />
          <span className="car-lightbox-counter">{activeImg + 1} / {count}</span>
        </div>
      )}
    </>
  );
}
