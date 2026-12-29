'use client';
import { useEffect, useCallback } from 'react';

// Shared modal dialog. Overlay + centered panel.
// props: open (boolean), onClose (fn), title (string or React node), children
export default function Modal({ open = false, onClose, title, className = '', children }) {
  const handleKey = useCallback(
    (e) => {
      if (open && e.key === 'Escape') onClose();
    },
    [open, onClose],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  if (!open) return null;

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className={['modal', className].filter(Boolean).join(' ')} role="dialog" aria-modal="true">
        {title && (
          <div className="modal-head">
            <h2 className="modal-title">{title}</h2>
            <button type="button" className="btn-ghost" onClick={onClose}>
              ×
            </button>
          </div>
        )}
        <div className="modal-body">{children}</div>
      </div>
    </>
  );
}
