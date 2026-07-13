import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Briefcase, Building2, MapPin, Clock, DollarSign,
  Wrench, FileText, ListChecks, Save, Send, AlertTriangle, RefreshCw,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import RichTextEditor from '../components/ui/RichTextEditor'
import { jdApi } from '../api/jdApi'
import { cn } from '../lib/utils'

const EMPLOYMENT_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE']

const EMPTY_FORM = {
  title: '', company: '', department: '', location: '', employmentType: '',
  experienceRequired: '', salaryRange: '', requiredSkills: '', description: '', responsibilities: '',
}

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Job title is required'
  const plainDescription = values.description.replace(/<(.|\n)*?>/g, '').trim()
  if (!plainDescription) errors.description = 'Job description is required'
  return errors
}

function Field({ icon: Icon, label, children, error }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
        <Icon className="h-3.5 w-3.5 text-slate-400" /> {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}

export default function JobDescriptionFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [savingStatus, setSavingStatus] = useState(null) // 'DRAFT' | 'PUBLISHED' | null

  const load = useCallback(async () => {
    if (!isEdit) return
    setLoading(true)
    setLoadError('')
    try {
      const jd = await jdApi.getById(id)
      setValues({
        title: jd.title || '', company: jd.company || '', department: jd.department || '',
        location: jd.location || '', employmentType: jd.employmentType || '',
        experienceRequired: jd.experienceRequired || '', salaryRange: jd.salaryRange || '',
        requiredSkills: jd.requiredSkills || '', description: jd.description || '',
        responsibilities: jd.responsibilities || '',
      })
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load this job description.')
    } finally {
      setLoading(false)
    }
  }, [id, isEdit])

  useEffect(() => { load() }, [load])

  const set = (field) => (e) => {
    const val = typeof e === 'string' ? e : e.target.value
    setValues((v) => ({ ...v, [field]: val }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const handleSave = async (status) => {
    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix the highlighted fields')
      return
    }

    setSavingStatus(status)
    try {
      const payload = { ...values, status }
      if (isEdit) {
        await jdApi.update(id, payload)
        toast.success('Job description updated')
      } else {
        await jdApi.create(payload)
        toast.success(status === 'DRAFT' ? 'Draft saved' : 'Job description published')
      }
      navigate('/job-descriptions')
    } catch (err) {
      const apiErrors = err.response?.data?.fieldErrors
      if (apiErrors) setErrors((prev) => ({ ...prev, ...apiErrors }))
      toast.error(err.response?.data?.message || 'Failed to save job description')
    } finally {
      setSavingStatus(null)
    }
  }

  return (
    <DashboardLayout title={isEdit ? 'Edit Job Description' : 'Create Job Description'}>
      <button
        onClick={() => navigate('/job-descriptions')}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to job descriptions
      </button>

      {loadError ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{loadError}</p>
          <Button variant="secondary" size="sm" onClick={load}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </Card>
      ) : loading ? (
        <Card className="space-y-4 p-5">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-40 w-full" />
        </Card>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 sm:p-6">
            <CardTitle className="mb-5 flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Briefcase className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Job Details
            </CardTitle>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field icon={Briefcase} label="Job Title *" error={errors.title}>
                  <input
                    value={values.title} onChange={set('title')} placeholder="e.g. Senior Backend Engineer"
                    className={cn('input-field', errors.title && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/50')}
                  />
                </Field>
              </div>

              <Field icon={Building2} label="Company">
                <input value={values.company} onChange={set('company')} placeholder="e.g. Acme Corp" className="input-field" />
              </Field>

              <Field icon={Briefcase} label="Department">
                <input value={values.department} onChange={set('department')} placeholder="e.g. Engineering" className="input-field" />
              </Field>

              <Field icon={MapPin} label="Location">
                <input value={values.location} onChange={set('location')} placeholder="e.g. Remote / Bengaluru, IN" className="input-field" />
              </Field>

              <Field icon={Briefcase} label="Employment Type">
                <select value={values.employmentType} onChange={set('employmentType')} className="input-field">
                  <option value="">Select type…</option>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t.replace('_', ' ')}</option>
                  ))}
                </select>
              </Field>

              <Field icon={Clock} label="Experience Required">
                <input value={values.experienceRequired} onChange={set('experienceRequired')} placeholder="e.g. 3-5 years" className="input-field" />
              </Field>

              <Field icon={DollarSign} label="Salary Range (optional)">
                <input value={values.salaryRange} onChange={set('salaryRange')} placeholder="e.g. $90,000 - $120,000" className="input-field" />
              </Field>

              <div className="sm:col-span-2">
                <Field icon={Wrench} label="Required Skills">
                  <input
                    value={values.requiredSkills} onChange={set('requiredSkills')}
                    placeholder="Comma-separated, e.g. Java, Spring Boot, MySQL, AWS"
                    className="input-field"
                  />
                </Field>
              </div>

              <div className="sm:col-span-2">
                <Field icon={FileText} label="Description *" error={errors.description}>
                  <RichTextEditor
                    value={values.description}
                    onChange={set('description')}
                    placeholder="Describe the role, team, and what success looks like…"
                    error={errors.description}
                  />
                </Field>
              </div>

              <div className="sm:col-span-2">
                <Field icon={ListChecks} label="Responsibilities">
                  <RichTextEditor
                    value={values.responsibilities}
                    onChange={set('responsibilities')}
                    placeholder="List the key responsibilities for this role…"
                  />
                </Field>
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => handleSave('DRAFT')}
                loading={savingStatus === 'DRAFT'}
                disabled={!!savingStatus}
              >
                <Save className="h-4 w-4" /> Save as Draft
              </Button>
              <Button
                onClick={() => handleSave('PUBLISHED')}
                loading={savingStatus === 'PUBLISHED'}
                disabled={!!savingStatus}
              >
                <Send className="h-4 w-4" /> {isEdit ? 'Update & Publish' : 'Publish'}
              </Button>
            </div>
          </Card>
        </motion.div>
      )}
    </DashboardLayout>
  )
}
