import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ open, onClose, onConfirm, title = 'Confirm', message = 'Are you sure?' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex gap-3 items-start mb-4">
        <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" />
        <p className="text-slate-600">{message}</p>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="btn btn-outline">Cancel</button>
        <button onClick={() => { onConfirm(); onClose(); }} className="btn btn-danger">Confirm</button>
      </div>
    </Modal>
  );
}
