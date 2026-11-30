import { useLayoutEffect, useRef } from 'react';

export default function AdminPagination({
  totalItems,
  pageSize = 5,
  currentPage,
  onPageChange,
  itemLabel = 'registros',
}) {
  const navRef = useRef(null);
  const prevTopRef = useRef(null);
  const maxContentHeightRef = useRef(0);
  const datasetKeyRef = useRef(`${totalItems}:${pageSize}`);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalItems);

  useLayoutEffect(() => {
    const navEl = navRef.current;
    const contentEl = navEl?.previousElementSibling;
    const nextDatasetKey = `${totalItems}:${pageSize}`;

    if (datasetKeyRef.current !== nextDatasetKey) {
      datasetKeyRef.current = nextDatasetKey;
      maxContentHeightRef.current = 0;
      if (contentEl && contentEl instanceof HTMLElement) {
        contentEl.style.minBlockSize = '';
      }
    }

    if (contentEl && contentEl instanceof HTMLElement) {
      if (totalPages <= 1) {
        maxContentHeightRef.current = 0;
        contentEl.style.minBlockSize = '';
      } else {
        const measured = contentEl.offsetHeight;
        if (measured > maxContentHeightRef.current) {
          maxContentHeightRef.current = measured;
        }
        if (maxContentHeightRef.current > 0) {
          contentEl.style.minBlockSize = `${maxContentHeightRef.current}px`;
        }
      }
    }

    if (prevTopRef.current !== null && navEl) {
      const nextTop = navEl.getBoundingClientRect().top;
      const delta = nextTop - prevTopRef.current;
      prevTopRef.current = null;
      if (Math.abs(delta) > 0.5) {
        window.scrollBy({ top: delta, behavior: 'instant' });
      }
    }
  }, [safePage, totalPages, totalItems, pageSize]);

  if (totalItems === 0) return null;

  const handlePageChange = (nextPage) => {
    const navEl = navRef.current;
    if (navEl) {
      prevTopRef.current = navEl.getBoundingClientRect().top;
    }
    onPageChange(nextPage);
  };

  return (
    <div
      ref={navRef}
      className="admin-table-pagination"
      aria-label={`Paginación de ${itemLabel}`}
    >
      <span className="admin-cell-sub" style={{ margin: 0 }}>
        Mostrando {startIdx + 1}–{endIdx} de {totalItems} {itemLabel}
      </span>
      <div className="admin-ruta-controls">
        <button
          type="button"
          className="admin-ruta-nav-btn"
          aria-label={`Página anterior de ${itemLabel}`}
          disabled={safePage <= 1}
          onClick={() => handlePageChange(Math.max(1, safePage - 1))}
        >
          ‹
        </button>
        <span className="admin-ruta-counter" aria-live="polite">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          className="admin-ruta-nav-btn"
          aria-label={`Página siguiente de ${itemLabel}`}
          disabled={safePage >= totalPages}
          onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
        >
          ›
        </button>
      </div>
    </div>
  );
}
