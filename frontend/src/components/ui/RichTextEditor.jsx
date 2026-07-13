import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { cn } from '../../lib/utils'

const MODULES = {
  toolbar: [
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link'],
    ['clean'],
  ],
}

/**
 * Thin wrapper around react-quill so the rest of the app never imports it
 * directly. Styled to match the app's rounded/glass input aesthetic and to
 * respect dark mode via a scoped stylesheet override.
 */
export default function RichTextEditor({ value, onChange, placeholder, error }) {
  return (
    <div className={cn('quill-wrapper rounded-xl overflow-hidden border', error ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700')}>
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={MODULES}
        placeholder={placeholder}
      />
      <style>{`
        .quill-wrapper .ql-toolbar { border: none; border-bottom: 1px solid rgb(226 232 240); background: rgba(248,250,252,0.6); }
        .dark .quill-wrapper .ql-toolbar { border-bottom-color: rgb(51 65 85); background: rgba(15,23,42,0.4); }
        .quill-wrapper .ql-container { border: none; font-family: 'Inter', sans-serif; font-size: 0.875rem; min-height: 140px; }
        .dark .quill-wrapper .ql-editor { color: rgb(226 232 240); }
        .dark .quill-wrapper .ql-stroke { stroke: rgb(148 163 184); }
        .dark .quill-wrapper .ql-fill { fill: rgb(148 163 184); }
        .dark .quill-wrapper .ql-picker { color: rgb(148 163 184); }
      `}</style>
    </div>
  )
}
