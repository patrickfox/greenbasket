import { useEffect, useRef } from 'react';
import { ModalProps } from '../../../types';
import { ModalContent } from '../shared/ModalContent';
import styles from './DialogModal.module.css';

export function DialogModal({ isOpen, onClose, initialTab }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  function handleDialogClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onClose();
  }

  return (
    // Clicking the backdrop closes the dialog. This is a pointer convenience;
    // Escape (built into <dialog>) and the close button are the keyboard paths.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClose={onClose}
      onClick={handleDialogClick}
      aria-labelledby="modal-title"
    >
      <div className={styles.panel}>
        <ModalContent initialTab={initialTab} titleId="modal-title" onClose={onClose} />
      </div>
    </dialog>
  );
}
