import { useState, useRef, useEffect, useCallback } from 'react';

export default function MobileCardCarousel({
  items,
  getKey,
  getSlideLabel,
  renderSlide,
  carouselLabel,
  emptyContent = null,
  headerLeft = null,
  subHeader = null,
  showEmptyControls = false,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const trackRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const settledIdxRef = useRef(0);

  const safeIdx = items.length > 0 ? Math.min(activeIdx, items.length - 1) : 0;

  const goToSlide = useCallback(
    (rawIdx, { redirectDisabledFocus = false } = {}) => {
      const track = trackRef.current;
      if (!track || items.length === 0) return;

      const idx = Math.max(0, Math.min(rawIdx, items.length - 1));
      const slide = track.children[idx];
      if (slide) {
        const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
        track.scrollTo({ left: Math.max(0, targetLeft) });
      }

      setActiveIdx(idx);
      if (settledIdxRef.current !== idx) {
        settledIdxRef.current = idx;
        setAnnouncement(getSlideLabel(items[idx], idx, items.length));
      }

      if (redirectDisabledFocus) {
        if (idx === 0 && document.activeElement === prevBtnRef.current) {
          nextBtnRef.current?.focus();
        } else if (idx === items.length - 1 && document.activeElement === nextBtnRef.current) {
          prevBtnRef.current?.focus();
        }
      }
    },
    [items, getSlideLabel]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const findClosestIndex = () => {
      const slides = [...track.children];
      if (slides.length === 0) return 0;
      const containerCenter = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      slides.forEach((el, idx) => {
        const itemCenter = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(containerCenter - itemCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      return closest;
    };

    const settleToIndex = (idx) => {
      if (idx < 0 || idx >= items.length) return;
      setActiveIdx(idx);
      if (settledIdxRef.current !== idx) {
        settledIdxRef.current = idx;
        setAnnouncement(getSlideLabel(items[idx], idx, items.length));
      }
    };

    if ('onscrollsnapchange' in HTMLElement.prototype) {
      const onSnapChange = (event) => {
        const slides = [...track.children];
        const idx = slides.indexOf(event.snapTargetInline);
        settleToIndex(idx >= 0 ? idx : findClosestIndex());
      };
      track.addEventListener('scrollsnapchange', onSnapChange);
      return () => track.removeEventListener('scrollsnapchange', onSnapChange);
    }

    let rafId = null;
    let settleTimer = null;
    const supportsScrollEnd = 'onscrollend' in HTMLElement.prototype;

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          setActiveIdx(findClosestIndex());
        });
      }
      if (!supportsScrollEnd) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => settleToIndex(findClosestIndex()), 110);
      }
    };

    const onScrollEnd = () => {
      clearTimeout(settleTimer);
      settleToIndex(findClosestIndex());
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', onScrollEnd);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
      track.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', onScrollEnd);
      }
    };
  }, [items, getSlideLabel]);

  if (items.length === 0) {
    return (
      <div className="admin-ruta-carousel">
        {(headerLeft || showEmptyControls) && (
          <div className={`admin-ruta-toolbar ${headerLeft ? '' : 'is-centered'}`}>
            {headerLeft}
            {showEmptyControls && (
              <div className="admin-ruta-controls">
                <button
                  type="button"
                  className="admin-ruta-nav-btn"
                  aria-label="Elemento anterior"
                  disabled
                >
                  ‹
                </button>
                <span className="admin-ruta-counter" aria-hidden="true">
                  0 / 0
                </span>
                <button
                  type="button"
                  className="admin-ruta-nav-btn"
                  aria-label="Siguiente elemento"
                  disabled
                >
                  ›
                </button>
              </div>
            )}
          </div>
        )}
        {subHeader}
        {emptyContent}
      </div>
    );
  }

  return (
    <section className="admin-ruta-carousel" aria-roledescription="carousel" aria-label={carouselLabel}>
      <div className={`admin-ruta-toolbar ${headerLeft ? '' : 'is-centered'}`}>
        {headerLeft}

        <div className="admin-ruta-controls">
          <button
            ref={prevBtnRef}
            type="button"
            className="admin-ruta-nav-btn"
            aria-label="Elemento anterior"
            disabled={safeIdx <= 0}
            onClick={() => goToSlide(safeIdx - 1, { redirectDisabledFocus: true })}
          >
            ‹
          </button>
          <span className="admin-ruta-counter" aria-hidden="true">
            {safeIdx + 1} / {items.length}
          </span>
          <button
            ref={nextBtnRef}
            type="button"
            className="admin-ruta-nav-btn"
            aria-label="Siguiente elemento"
            disabled={safeIdx >= items.length - 1}
            onClick={() => goToSlide(safeIdx + 1, { redirectDisabledFocus: true })}
          >
            ›
          </button>
        </div>
      </div>

      {subHeader}

      <div ref={trackRef} className="admin-ruta-track" tabIndex={0} role="group" aria-label={carouselLabel}>
        {items.map((item, idx) => (
          <article
            key={getKey(item)}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} de ${items.length}`}
            className={`admin-ruta-slide ${idx === safeIdx ? 'is-active' : ''}`}
          >
            {renderSlide(item, idx, { isActive: idx === safeIdx })}
          </article>
        ))}
      </div>

      <p className="admin-sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <nav className="admin-ruta-markers" aria-label={`Navegar ${carouselLabel.toLowerCase()}`}>
        {items.map((item, idx) => (
          <button
            key={getKey(item)}
            type="button"
            className="admin-ruta-dot"
            aria-label={`Ir a ${getSlideLabel(item, idx, items.length)}`}
            aria-current={idx === safeIdx ? 'true' : undefined}
            onClick={() => goToSlide(idx)}
          />
        ))}
      </nav>
    </section>
  );
}
