import { AlertTriangle } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function DeleteConfirmModal({
  open, onClose, onConfirm, loading, itemLabel,
  title = 'Delete resume',
  description = 'This will permanently remove the resume and its stored file. This action cannot be undone.',
  confirmLabel = 'Delete resume',
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-900/20">
          <AlertTriangle className="h-5 w-5 text-rose-500" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <span className="font-semibold">{itemLabel}</span>? {description}
        </p>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}
