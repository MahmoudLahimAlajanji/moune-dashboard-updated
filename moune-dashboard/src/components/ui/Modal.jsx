import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

export default function Modal({ onClose, title, children, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="modal" aria-label={title} onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }}>
    <header><h2>{title}</h2><button className="icon-button" disabled={busy} onClick={onClose} aria-label="إغلاق"><FiX /></button></header>
    <div className="modal-body">{children}</div>
  </dialog>;
}
