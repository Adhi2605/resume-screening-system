import { useState } from 'react'
import toast from 'react-hot-toast'
import { KeyRound, Eye, EyeOff, Save } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Button from '../ui/Button'
import { authApi } from '../../api/authApi'
import { cn } from '../../lib/utils'

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' }

function validate(values) {
  const errors = {}
  if (!values.currentPassword) errors.currentPassword = 'Current password is required'
  if (!values.newPassword) errors.newPassword = 'New password is required'
  else if (values.newPassword.length < 6) errors.newPassword = 'Must be at least 6 characters'
  if (values.confirmPassword !== values.newPassword) errors.confirmPassword = 'Passwords do not match'
  return errors
}

function PasswordField({ label, value, onChange, error, show, onToggleShow }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className={cn('input-field pr-10', error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/50')}
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}

export default function ChangePasswordCard() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      await authApi.changePassword(values.currentPassword, values.newPassword)
      toast.success('Password changed successfully')
      setValues(EMPTY)
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to change password'
      if (err.response?.status === 401) {
        setErrors({ currentPassword: message })
      } else {
        toast.error(message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-5">
      <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
        <KeyRound className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Change Password
      </CardTitle>

      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordField label="Current Password" value={values.currentPassword} onChange={set('currentPassword')}
          error={errors.currentPassword} show={show} onToggleShow={() => setShow((s) => !s)} />
        <PasswordField label="New Password" value={values.newPassword} onChange={set('newPassword')}
          error={errors.newPassword} show={show} onToggleShow={() => setShow((s) => !s)} />
        <PasswordField label="Confirm New Password" value={values.confirmPassword} onChange={set('confirmPassword')}
          error={errors.confirmPassword} show={show} onToggleShow={() => setShow((s) => !s)} />

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" /> Update Password
          </Button>
        </div>
      </form>
    </Card>
  )
}
