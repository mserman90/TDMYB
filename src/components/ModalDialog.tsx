import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  title,
  titleId,
  maxWidthClass = 'max-w-3xl',
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive enhancement fallback for browsers without native closedby="any" support
  const handleDialogClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();
    const isInside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;

    if (!isInside) {
      dialog.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleDialogClick}
      className={`m-auto rounded-2xl bg-white text-slate-900 shadow-2xl p-0 w-[calc(100%-1rem)] sm:w-[calc(100%-1.5rem)] ${maxWidthClass} max-h-[88dvh] overflow-hidden backdrop:bg-black/75 backdrop:backdrop-blur-sm`}
    >
      <div className="flex flex-col max-h-[88dvh]">
        <div className="p-4 sm:p-5 border-b border-gray-100 flex justify-between items-center gap-3 bg-gray-50 shrink-0">
          <h1
            id={titleId}
            className="font-bold text-emerald-900 text-base sm:text-xl leading-snug min-w-0 break-words"
          >
            {title}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              aria-label="Kapat"
              className="text-gray-500 hover:text-emerald-700 bg-gray-200 hover:bg-gray-300 rounded-full w-10 h-10 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </form>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </dialog>
  );
}
