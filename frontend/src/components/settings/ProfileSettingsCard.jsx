import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { User, Mail, Calendar, Shield, Save } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import Button from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/authApi'
import { formatDate } from '../../lib/utils'

export default function ProfileSettingsCard() {
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    authApi.getProfile()
      .then((p) => { setProfile(p); setFullName(p.fullName || '') })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    if (!fullName.trim()) {
      toast.error('Full name cannot be empty')
      return
    }
    setSaving(true)
    try {
      const updated = await authApi.updateProfile(fullName.trim())
      setProfile(updated)
      updateUser({ fullName: updated.fullName })
      toast.success('Profile updated')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-5">
      <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
        <User className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Profile Settings
      </CardTitle>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-500">{error}</p>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Mail className="h-3.5 w-3.5 text-slate-400" /> Email
            </label>
            <input value={profile?.email || user?.email || ''} disabled className="input-field opacity-60" />
            <p className="mt-1 text-xs text-slate-400">Email cannot be changed for this account.</p>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-800">
            <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> Role: {profile?.role || 'ADMIN'}</span>
            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Member since {formatDate(profile?.memberSince)}</span>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} loading={saving}>
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
