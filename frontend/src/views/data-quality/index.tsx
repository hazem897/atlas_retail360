'use client'

import { useRef, useState } from 'react'

import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FileWarning,
  Gauge,
  Info,
  KeyRound,
  LoaderCircle,
  Rows3,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useAdmin } from '@/contexts/AdminContext'
import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'

type UploadedFile = {
  id: string
  name: string
  size: number
  createdAt: string
}

type DataIssue = {
  column: string
  rowNumber: number
  value: unknown
  type: string
  severity: string
}

type Analysis = {
  fileName: string
  sheetName: string | null
  profile: {
    rows: number
    columns: number
    totalCells: number
    duplicateRows: number
    duplicateKeys: number
    nullValues: number
    qualityScore: number
  }
  columns: Array<{
    name: string
    dataType: string
    nonNullCount: number
    nullCount: number
    missingPercent: number
    uniqueCount: number
    samples: unknown[]
  }>
  missingByColumn: Array<{ column: string; missing: number }>
  typeDistribution: Record<string, number>
  issueCounts: Record<string, number>
  totalIssues: number
  displayedIssueCount: number
  issuesTruncated: boolean
  issues: DataIssue[]
  suggestions: Array<{ action: string; label: string; affectedCount: number }>
}

const chartColors = ['#0d9488', '#f59e0b', '#ef4444', '#2563eb', '#8b5cf6', '#64748b']
const pageSize = 25

function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value)
}

function formatBytes(bytes: number, locale: string): string {
  if (bytes < 1024 * 1024) return `${formatNumber(Math.round(bytes / 1024), locale)} KB`

  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / (1024 * 1024))} MB`
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'object') return JSON.stringify(value)

  return String(value)
}

async function responseMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json()

    return typeof data.message === 'string' ? data.message : fallback
  } catch {
    return fallback
  }
}

export default function DataQualityPage() {
  const router = useRouter()
  const { locale, t } = useLocale()
  const formatLocale = locale === 'fr' ? 'fr-FR' : 'en-US'
  const { admin, loading: adminLoading } = useAdmin()
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<UploadedFile | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [keyColumns, setKeyColumns] = useState<string[]>([])
  const [outlierMethod, setOutlierMethod] = useState<'both' | 'iqr' | 'z_score'>('both')
  const [approvedActions, setApprovedActions] = useState<string[]>([])
  const [issuePage, setIssuePage] = useState(0)
  const [issueFilter, setIssueFilter] = useState('all')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  function handleUnauthorized(response: Response): boolean {
    if (response.status === 401) {
      window.sessionStorage.removeItem(TAB_SESSION_KEY)
      router.replace('/login?expired=1')

      return true
    }

    return false
  }

  async function runAnalysis(fileId: string, keys: string[], method: typeof outlierMethod) {
    setAnalyzing(true)
    setError('')
    setStatus('')
    setIssuePage(0)

    try {
      const response = await apiFetch(`/data-quality/analyze/${fileId}`, {
        method: 'POST',
        body: JSON.stringify({ keyColumns: keys, outlierMethod: method }),
      })

      if (handleUnauthorized(response)) return
      if (!response.ok) throw new Error(await responseMessage(response, t('The file could not be analyzed.')))
      const result = await response.json()

      setAnalysis(result.analysis as Analysis)
      setApprovedActions([])
      setStatus(
        t(
          'Analysis completed using the uploaded file. The original has not been changed and no rows were imported into the business database.'
        )
      )
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('The analysis failed. Please try again.'))
    } finally {
      setAnalyzing(false)
    }
  }

  async function uploadFile(candidate?: File) {
    if (!candidate) return
    const extension = candidate.name.split('.').pop()?.toLowerCase()

    if (!['csv', 'xlsx', 'xls'].includes(extension || '')) {
      setError(t('Choose a CSV, XLSX, or XLS file.'))

      return
    }

    if (candidate.size > 50 * 1024 * 1024) {
      setError(t('The file is larger than the 50 MB upload limit.'))

      return
    }

    setUploading(true)
    setError('')
    setStatus('')
    setAnalysis(null)
    setApprovedActions([])

    try {
      const payload = new FormData()

      payload.append('file', candidate)
      const response = await apiFetch('/data-quality/files', { method: 'POST', body: payload })

      if (handleUnauthorized(response)) return
      if (!response.ok) throw new Error(await responseMessage(response, t('The file could not be uploaded.')))
      const result = await response.json()
      const uploaded = result.file as UploadedFile

      setFile(uploaded)
      setKeyColumns([])
      await runAnalysis(uploaded.id, [], outlierMethod)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('The upload failed. Please try again.'))
    } finally {
      setUploading(false)
    }
  }

  async function downloadReport() {
    if (!file) return
    setReporting(true)
    setError('')

    try {
      const response = await apiFetch(`/data-quality/report/${file.id}`, {
        method: 'POST',
        body: JSON.stringify({ keyColumns, outlierMethod }),
      })

      if (handleUnauthorized(response)) return
      if (!response.ok) throw new Error(await responseMessage(response, t('The report could not be generated.')))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${file.name.replace(/\.[^.]+$/, '')}-quality-report.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('The report could not be generated.'))
    } finally {
      setReporting(false)
    }
  }

  async function exportCleaned(format: 'csv' | 'xlsx') {
    if (!file || approvedActions.length === 0) return
    setExporting(true)
    setError('')

    try {
      const response = await apiFetch(`/data-quality/export/${file.id}`, {
        method: 'POST',
        body: JSON.stringify({ actions: approvedActions, keyColumns, format }),
      })

      if (handleUnauthorized(response)) return
      if (!response.ok) throw new Error(await responseMessage(response, t('The cleaned file could not be exported.')))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${file.name.replace(/\.[^.]+$/, '')}-cleaned.${format}`
      link.click()
      URL.revokeObjectURL(url)
      setStatus(t('The cleaned copy has been downloaded. Your original upload remains unchanged.'))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('The cleaned file could not be exported.'))
    } finally {
      setExporting(false)
    }
  }

  function toggleKey(column: string) {
    setKeyColumns((current) =>
      current.includes(column) ? current.filter((value) => value !== column) : [...current, column]
    )
  }

  function toggleAction(action: string) {
    setApprovedActions((current) =>
      current.includes(action) ? current.filter((value) => value !== action) : [...current, action]
    )
  }

  function toggleAllActions() {
    if (!analysis?.suggestions.length) return

    if (approvedActions.length === analysis.suggestions.length) {
      setApprovedActions([])
    } else {
      setApprovedActions(analysis.suggestions.map((item) => item.action))
    }
  }

  if (adminLoading) {
    return (
      <div className='flex min-h-96 flex-col items-center justify-center gap-3 text-[#12304A]'>
        <div className='flex size-12 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]'>
          <LoaderCircle className='size-6 animate-spin' />
        </div>
        <p className='text-sm font-medium text-slate-600'>{t('Loading administrator access…')}</p>
      </div>
    )
  }

  if (admin?.role !== 'SUPER_ADMIN') {
    return (
      <section className='mx-auto mt-8 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50/90 p-8 text-center shadow-sm'>
        <div className='mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700'>
          <ShieldCheck className='size-8' />
        </div>
        <h1 className='mt-4 text-xl font-bold text-[#12304A]'>{t('Administrator access required')}</h1>
        <p className='mt-2 text-sm text-slate-600'>
          {t('This file validation workspace is available to super administrators only.')}
        </p>
      </section>
    )
  }

  const filteredIssues = analysis?.issues.filter((issue) => issueFilter === 'all' || issue.type === issueFilter) || []
  const pageCount = Math.max(1, Math.ceil(filteredIssues.length / pageSize))
  const visibleIssues = filteredIssues.slice(issuePage * pageSize, (issuePage + 1) * pageSize)

  const scoreColor =
    !analysis || analysis.profile.qualityScore >= 90
      ? 'text-emerald-700'
      : analysis.profile.qualityScore >= 70
        ? 'text-amber-700'
        : 'text-red-700'

  const scoreBarColor =
    !analysis || analysis.profile.qualityScore >= 90
      ? 'bg-emerald-500'
      : analysis.profile.qualityScore >= 70
        ? 'bg-amber-500'
        : 'bg-red-500'

  const issueChartData = Object.entries(analysis?.issueCounts || {})
    .map(([type, count]) => ({ type, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 8)

  const typeChartData = Object.entries(analysis?.typeDistribution || {}).map(([type, count]) => ({ type, count }))

  return (
    <main className='space-y-6 pb-12'>
      {/* Hero Header */}
      <header className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F263B] via-[#12304A] to-[#0D9488] p-6 text-white shadow-xl sm:p-8'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-15'
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className='relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
          <div className='max-w-3xl'>
            <div className='inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-100 backdrop-blur-sm'>
              <ShieldCheck className='size-4 text-teal-300' />
              {t('Private administrator workspace')}
            </div>
            <h1 className='mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl'>
              {t('Data Quality & File Validation')}
            </h1>
            <p className='mt-2 max-w-2xl text-sm leading-6 text-slate-200/95'>
              {t(
                'Profile real retail files, uncover data issues, approve the changes you want, and export a cleaned copy.'
              )}
            </p>
          </div>
          {file && (
            <div className='flex flex-wrap items-center gap-3'>
              <button
                type='button'
                onClick={downloadReport}
                disabled={reporting || !analysis}
                className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition-all hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {reporting ? <LoaderCircle className='size-4 animate-spin' /> : <Download className='size-4' />}
                {t('Quality report')}
              </button>
            </div>
          )}
        </div>
        <div className='pointer-events-none absolute -right-12 -bottom-20 size-64 rounded-full bg-teal-300/20 blur-3xl' />
        <div className='pointer-events-none absolute -top-16 right-1/3 size-44 rounded-full bg-amber-300/10 blur-3xl' />
      </header>

      {/* Alerts */}
      {error && (
        <div
          role='alert'
          className='flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-800 shadow-sm sm:flex-row sm:items-center'
        >
          <AlertCircle className='mt-0.5 size-5 shrink-0 text-red-600 sm:mt-0' />
          <span className='flex-1 font-medium'>{error}</span>
          {file && (
            <button
              type='button'
              onClick={() => void runAnalysis(file.id, keyColumns, outlierMethod)}
              disabled={analyzing}
              className='inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-bold text-red-800 shadow-xs transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto'
            >
              {analyzing ? <LoaderCircle className='size-4 animate-spin' /> : <FileCheck2 className='size-4' />}
              {t('Retry analysis')}
            </button>
          )}
        </div>
      )}

      {status && (
        <div
          role='status'
          className='flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-900 shadow-sm'
        >
          <CheckCircle2 className='mt-0.5 size-5 shrink-0 text-emerald-600' />
          <span className='font-medium'>{status}</span>
        </div>
      )}

      {analysis && analysis.totalIssues > 0 && (
        <div
          role='status'
          className='flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-950 shadow-sm'
        >
          <AlertTriangle className='mt-0.5 size-5 shrink-0 text-amber-600' />
          <span>
            <strong className='font-semibold'>{t('Validation warning')}:</strong>{' '}
            {formatNumber(analysis.totalIssues, formatLocale)}{' '}
            {t('data quality issue(s) were found. Review the findings and approve any cleaning actions before exporting.')}
          </span>
        </div>
      )}

      {/* Upload & Controls Grid */}
      <section className='grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]'>
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            void uploadFile(event.dataTransfer.files[0])
          }}
          className={`group relative flex flex-col justify-center rounded-2xl border-2 border-dashed p-6 transition-all duration-200 sm:p-8 ${
            dragging
              ? 'scale-[1.01] border-[#0D9488] bg-emerald-50/80 shadow-md ring-4 ring-[#0D9488]/10'
              : 'border-slate-300 bg-white shadow-sm hover:border-[#0D9488]/60 hover:shadow-md'
          }`}
        >
          <input
            ref={fileInput}
            className='hidden'
            type='file'
            accept='.csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            onChange={(event) => {
              void uploadFile(event.target.files?.[0])
              event.currentTarget.value = ''
            }}
          />
          <div className='flex flex-col items-start gap-5 sm:flex-row sm:items-center'>
            <div
              className={`flex size-16 shrink-0 items-center justify-center rounded-2xl border transition-all duration-200 ${
                dragging
                  ? 'border-[#0D9488]/40 bg-[#0D9488] text-white shadow-lg shadow-[#0D9488]/25'
                  : 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 text-[#0D9488]'
              }`}
            >
              {uploading || analyzing ? (
                <LoaderCircle className='size-7 animate-spin' />
              ) : (
                <UploadCloud className='size-7' />
              )}
            </div>

            <div className='min-w-0 flex-1'>
              <h2 className='text-lg font-bold tracking-tight text-[#12304A]'>
                {t('Upload a dataset for validation')}
              </h2>
              <p className='mt-1 text-sm leading-6 text-slate-600'>
                {t(
                  'Drag and drop a file here, or browse from your computer. CSV, XLSX and XLS · up to 50 MB, 1,000,000 rows and 250 columns.'
                )}
              </p>

              <div className='mt-3 flex flex-wrap items-center gap-2'>
                {['CSV', 'XLSX', 'XLS'].map((ext) => (
                  <span
                    key={ext}
                    className='rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600'
                  >
                    .{ext}
                  </span>
                ))}
                <span className='rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800'>
                  Max 50 Mo
                </span>
              </div>

              {file && (
                <div className='mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs text-emerald-950'>
                  <FileSpreadsheet className='size-4 shrink-0 text-[#0D9488]' />
                  <span className='max-w-xs truncate font-bold'>{file.name}</span>
                  <span className='text-emerald-700'>· {formatBytes(file.size, formatLocale)}</span>
                </div>
              )}
            </div>

            <button
              type='button'
              onClick={() => fileInput.current?.click()}
              disabled={uploading || analyzing}
              className='inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#12304A] to-[#1a4468] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#12304A]/15 transition-all hover:from-[#163b5c] hover:to-[#0D9488] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'
            >
              <FileText className='size-4' />
              {t('Browse files')}
            </button>
          </div>
        </div>

        <aside className='flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md'>
          <div>
            <div className='flex items-center gap-3'>
              <div className='flex size-10 items-center justify-center rounded-xl border border-amber-200/70 bg-amber-50 text-amber-600'>
                <FileCheck2 className='size-5' />
              </div>
              <div>
                <h2 className='font-bold text-[#12304A]'>{t('Validation controls')}</h2>
                <p className='text-xs text-slate-500'>{t('Choose the rules used for this file')}</p>
              </div>
            </div>

            <label className='mt-5 block text-xs font-bold tracking-wide text-slate-600 uppercase' htmlFor='outlier-method'>
              {t('Statistical outlier method')}
            </label>
            <select
              id='outlier-method'
              value={outlierMethod}
              onChange={(event) => setOutlierMethod(event.target.value as typeof outlierMethod)}
              className='mt-2 w-full cursor-pointer rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-4 focus:ring-[#0D9488]/15'
            >
              <option value='both'>{t('IQR + Z-score')}</option>
              <option value='iqr'>{t('IQR only')}</option>
              <option value='z_score'>{t('Z-score only (|z| > 3)')}</option>
            </select>
          </div>

          <div className='mt-4 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs leading-5 text-slate-500'>
            <Info className='mt-0.5 size-4 shrink-0 text-[#0D9488]' />
            <span>
              {t(
                'Select one or more columns below as a unique key, then rerun the analysis to check repeated key values.'
              )}
            </span>
          </div>
        </aside>
      </section>

      {analyzing && (
        <div className='flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/90 p-4 text-sm font-medium text-blue-900 shadow-sm'>
          <LoaderCircle className='size-5 shrink-0 animate-spin text-blue-600' />
          <span>{t('Pandas is profiling the uploaded file and checking its actual values…')}</span>
        </div>
      )}

      {analysis && (
        <>
          {/* KPI Cards */}
          <section aria-label={t('Quality KPIs')} className='grid grid-cols-2 gap-4 xl:grid-cols-5'>
            <article className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold tracking-wide text-slate-500 uppercase'>{t('Quality score')}</p>
                <span className='flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-[#0D9488]'>
                  <Gauge className='size-4' />
                </span>
              </div>
              <p className={`mt-2 text-2xl font-extrabold tabular-nums ${scoreColor}`}>
                {analysis.profile.qualityScore}%
              </p>
              <div className='mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100'>
                <div
                  className={`h-full rounded-full transition-all duration-500 ${scoreBarColor}`}
                  style={{ width: `${Math.min(100, Math.max(0, analysis.profile.qualityScore))}%` }}
                />
              </div>
              <p className='mt-1.5 text-xs text-slate-500'>{t('Based on detected issues')}</p>
            </article>

            <article className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold tracking-wide text-slate-500 uppercase'>{t('Rows')}</p>
                <span className='flex size-8 items-center justify-center rounded-lg bg-slate-100 text-[#12304A]'>
                  <Rows3 className='size-4' />
                </span>
              </div>
              <p className='mt-2 text-2xl font-extrabold tabular-nums text-[#12304A]'>
                {formatNumber(analysis.profile.rows, formatLocale)}
              </p>
              <p className='mt-2 text-xs text-slate-500'>{t('Uploaded data rows')}</p>
            </article>

            <article className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold tracking-wide text-slate-500 uppercase'>{t('Columns')}</p>
                <span className='flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600'>
                  <Columns3 className='size-4' />
                </span>
              </div>
              <p className='mt-2 text-2xl font-extrabold tabular-nums text-[#12304A]'>
                {formatNumber(analysis.profile.columns, formatLocale)}
              </p>
              <p className='mt-2 text-xs text-slate-500'>{t('Detected fields')}</p>
            </article>

            <article className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold tracking-wide text-slate-500 uppercase'>{t('Issues found')}</p>
                <span
                  className={`flex size-8 items-center justify-center rounded-lg ${
                    analysis.totalIssues ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  <AlertTriangle className='size-4' />
                </span>
              </div>
              <p
                className={`mt-2 text-2xl font-extrabold tabular-nums ${
                  analysis.totalIssues ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {formatNumber(analysis.totalIssues, formatLocale)}
              </p>
              <p className='mt-2 text-xs text-slate-500'>
                {formatNumber(analysis.displayedIssueCount, formatLocale)} {t('shown')}
              </p>
            </article>

            <article className='col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5 xl:col-span-1'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold tracking-wide text-slate-500 uppercase'>{t('Missing values')}</p>
                <span
                  className={`flex size-8 items-center justify-center rounded-lg ${
                    analysis.profile.nullValues ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  <FileWarning className='size-4' />
                </span>
              </div>
              <p
                className={`mt-2 text-2xl font-extrabold tabular-nums ${
                  analysis.profile.nullValues ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {formatNumber(analysis.profile.nullValues, formatLocale)}
              </p>
              <p className='mt-2 text-xs text-slate-500'>
                {formatNumber(analysis.profile.duplicateRows, formatLocale)} {t('duplicate rows')}
              </p>
            </article>
          </section>

          {/* Isolation Notice */}
          <div className='flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 to-teal-50/70 p-4 text-sm text-emerald-950 shadow-xs sm:flex-row sm:items-start'>
            <CheckCircle2 className='mt-0.5 size-5 shrink-0 text-[#0D9488]' />
            <div>
              <p className='font-bold text-[#12304A]'>{t('Analysis is based on the uploaded file.')}</p>
              <p className='mt-0.5 text-emerald-900'>
                {t('The original file is preserved in private storage. No uploaded records are added to the main database.')}
                {analysis.sheetName ? ` ${t('First worksheet analyzed')}: ${analysis.sheetName}.` : ''}
              </p>
            </div>
          </div>

          {/* Charts */}
          <section className='grid gap-5 xl:grid-cols-2'>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='mb-4 flex items-center justify-between'>
                <div>
                  <h2 className='font-bold text-[#12304A]'>{t('Issues by type')}</h2>
                  <p className='text-xs text-slate-500'>{t('Counts are computed from the full dataset')}</p>
                </div>
              </div>
              {issueChartData.length ? (
                <ResponsiveContainer width='100%' height={280}>
                  <BarChart data={issueChartData} margin={{ left: 0, right: 12, bottom: 35 }}>
                    <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#e2e8f0' />
                    <XAxis
                      dataKey='type'
                      angle={-25}
                      textAnchor='end'
                      interval={0}
                      height={60}
                      tick={{ fontSize: 10, fill: '#475569' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey='count' name={t('Issues')} fill='#0D9488' radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className='flex h-[280px] items-center justify-center rounded-xl bg-slate-50/60 text-sm text-slate-500'>
                  {t('No issues detected in this file.')}
                </div>
              )}
            </article>

            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='mb-4'>
                <h2 className='font-bold text-[#12304A]'>{t('Detected data types')}</h2>
                <p className='text-xs text-slate-500'>{t('Column type distribution from Pandas profiling')}</p>
              </div>
              {typeChartData.length ? (
                <ResponsiveContainer width='100%' height={280}>
                  <PieChart>
                    <Pie
                      data={typeChartData}
                      dataKey='count'
                      nameKey='type'
                      cx='50%'
                      cy='46%'
                      innerRadius={52}
                      outerRadius={90}
                      paddingAngle={3}
                      label
                    >
                      {typeChartData.map((entry, index) => (
                        <Cell key={entry.type} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend verticalAlign='bottom' iconType='circle' wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className='flex h-[280px] items-center justify-center rounded-xl bg-slate-50/60 text-sm text-slate-500'>
                  {t('No columns to profile.')}
                </div>
              )}
            </article>
          </section>

          {/* Column Profile & Key Selection */}
          <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
              <div>
                <div className='flex items-center gap-2'>
                  <KeyRound className='size-5 text-[#0D9488]' />
                  <h2 className='text-lg font-bold text-[#12304A]'>{t('Column profile & key selection')}</h2>
                </div>
                <p className='mt-1 text-sm text-slate-500'>{t('Select one or more columns to detect non-unique records.')}</p>
              </div>
              <button
                type='button'
                onClick={() => file && void runAnalysis(file.id, keyColumns, outlierMethod)}
                disabled={analyzing || !file}
                className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-50'
              >
                {analyzing ? <LoaderCircle className='size-4 animate-spin' /> : <FileCheck2 className='size-4' />}
                <span>{t('Run analysis')}</span>
                {keyColumns.length > 0 && (
                  <span className='rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold'>{keyColumns.length}</span>
                )}
              </button>
            </div>

            <div className='mt-5 overflow-x-auto rounded-xl border border-slate-200/80'>
              <table className='w-full min-w-[760px] text-left text-sm'>
                <thead className='bg-slate-50 text-xs font-bold tracking-wide text-slate-600 uppercase'>
                  <tr>
                    <th className='px-4 py-3'>{t('Key')}</th>
                    <th className='px-4 py-3'>{t('Column')}</th>
                    <th className='px-4 py-3'>{t('Inferred type')}</th>
                    <th className='px-4 py-3 text-right'>{t('Unique')}</th>
                    <th className='px-4 py-3 text-right'>{t('Missing')}</th>
                    <th className='px-4 py-3'>{t('Sample values')}</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100'>
                  {analysis.columns.map((column) => {
                    const isKey = keyColumns.includes(column.name)

                    return (
                      <tr
                        key={column.name}
                        className={`transition-colors ${
                          isKey ? 'bg-emerald-50/50 hover:bg-emerald-50/80' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className='px-4 py-3'>
                          <input
                            type='checkbox'
                            aria-label={t('Use column as a key')}
                            checked={isKey}
                            onChange={() => toggleKey(column.name)}
                            className='size-4 cursor-pointer rounded accent-[#0D9488]'
                          />
                        </td>
                        <td className='px-4 py-3 font-semibold text-[#12304A]'>{column.name}</td>
                        <td className='px-4 py-3'>
                          <span className='rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700'>
                            {column.dataType}
                          </span>
                        </td>
                        <td className='px-4 py-3 text-right tabular-nums text-slate-700'>
                          {formatNumber(column.uniqueCount, formatLocale)}
                        </td>
                        <td className='px-4 py-3 text-right tabular-nums'>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                              column.nullCount ? 'bg-red-50 text-red-700' : 'text-slate-600'
                            }`}
                          >
                            {formatNumber(column.nullCount, formatLocale)} ({column.missingPercent}%)
                          </span>
                        </td>
                        <td className='max-w-64 truncate px-4 py-3 font-mono text-xs text-slate-500'>
                          {column.samples.map(displayValue).join(', ') || '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {keyColumns.length > 0 && (
              <div className='mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600'>
                <span className='font-semibold text-[#12304A]'>{t('Selected key')}:</span>
                {keyColumns.map((col) => (
                  <span key={col} className='rounded-md bg-[#0D9488]/10 px-2 py-0.5 font-semibold text-[#0D9488]'>
                    {col}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Detected Issues Table */}
          <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
              <div>
                <h2 className='text-lg font-bold text-[#12304A]'>{t('Detected issues')}</h2>
                <p className='mt-1 text-sm text-slate-500'>{t('Showing actual row-level findings from the uploaded file.')}</p>
              </div>
              <label className='flex items-center gap-2 text-sm font-medium text-slate-600'>
                <span>{t('Filter')}</span>
                <select
                  value={issueFilter}
                  onChange={(event) => {
                    setIssueFilter(event.target.value)
                    setIssuePage(0)
                  }}
                  className='cursor-pointer rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#0D9488] focus:bg-white'
                >
                  <option value='all'>{t('All issue types')}</option>
                  {Object.keys(analysis.issueCounts).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {analysis.issuesTruncated && (
              <div className='mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900'>
                <AlertTriangle className='mt-0.5 size-4 shrink-0 text-amber-600' />
                <span>
                  {t('Displaying the first')} {formatNumber(analysis.displayedIssueCount, formatLocale)}{' '}
                  {t('findings for performance. Issue totals include the complete dataset.')}
                </span>
              </div>
            )}

            <div className='mt-4 overflow-x-auto rounded-xl border border-slate-200/80'>
              <table className='w-full min-w-[780px] text-left text-sm'>
                <thead className='bg-slate-50 text-xs font-bold tracking-wide text-slate-600 uppercase'>
                  <tr>
                    <th className='px-4 py-3'>{t('Column')}</th>
                    <th className='px-4 py-3'>{t('Row')}</th>
                    <th className='px-4 py-3'>{t('Detected value')}</th>
                    <th className='px-4 py-3'>{t('Issue type')}</th>
                    <th className='px-4 py-3'>{t('Severity')}</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100'>
                  {visibleIssues.map((issue, index) => (
                    <tr
                      key={`${issue.rowNumber}-${issue.type}-${issue.column}-${index}`}
                      className='transition-colors hover:bg-slate-50/80'
                    >
                      <td className='px-4 py-3 font-semibold text-[#12304A]'>{issue.column}</td>
                      <td className='px-4 py-3 tabular-nums text-slate-600'>
                        #{formatNumber(issue.rowNumber, formatLocale)}
                      </td>
                      <td
                        className='max-w-sm truncate px-4 py-3 font-mono text-xs text-slate-700'
                        title={displayValue(issue.value)}
                      >
                        <span className='rounded bg-slate-100 px-1.5 py-0.5'>{displayValue(issue.value)}</span>
                      </td>
                      <td className='px-4 py-3 text-slate-700'>{issue.type}</td>
                      <td className='px-4 py-3'>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            issue.severity === 'Élevée'
                              ? 'bg-red-50 text-red-700 ring-1 ring-red-200/60'
                              : issue.severity === 'Moyenne'
                                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/60'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              issue.severity === 'Élevée'
                                ? 'bg-red-500'
                                : issue.severity === 'Moyenne'
                                  ? 'bg-amber-500'
                                  : 'bg-slate-400'
                            }`}
                          />
                          {issue.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {visibleIssues.length === 0 && (
                    <tr>
                      <td colSpan={5} className='px-4 py-12 text-center text-sm text-slate-500'>
                        {t('No findings match this filter.')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className='mt-4 flex items-center justify-between pt-2 text-sm text-slate-600'>
              <span>
                {filteredIssues.length
                  ? `${t('Page')} ${formatNumber(issuePage + 1, formatLocale)} ${t('of')} ${formatNumber(pageCount, formatLocale)}`
                  : t('No findings')}
              </span>
              <div className='flex gap-2'>
                <button
                  type='button'
                  onClick={() => setIssuePage((page) => Math.max(0, page - 1))}
                  disabled={issuePage === 0}
                  className='inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40'
                >
                  <ChevronLeft className='size-3.5' />
                  {t('Previous')}
                </button>
                <button
                  type='button'
                  onClick={() => setIssuePage((page) => Math.min(pageCount - 1, page + 1))}
                  disabled={issuePage >= pageCount - 1}
                  className='inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40'
                >
                  {t('Next')}
                  <ChevronRight className='size-3.5' />
                </button>
              </div>
            </div>
          </section>

          {/* Cleaning Suggestions & Export */}
          <section className='grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]'>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div>
                  <div className='flex items-center gap-2'>
                    <Sparkles className='size-5 text-[#0D9488]' />
                    <h2 className='text-lg font-bold text-[#12304A]'>{t('Cleaning suggestions')}</h2>
                  </div>
                  <p className='mt-1 text-sm text-slate-500'>
                    {t('Nothing is changed until you select and approve a suggestion.')}
                  </p>
                </div>
                {analysis.suggestions.length > 0 && (
                  <button
                    type='button'
                    onClick={toggleAllActions}
                    className='cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#12304A] transition hover:border-[#0D9488]/40 hover:bg-emerald-50/60 hover:text-[#0D9488]'
                  >
                    {approvedActions.length === analysis.suggestions.length
                      ? t('Tout désélectionner')
                      : t('Tout sélectionner')}
                  </button>
                )}
              </div>

              {analysis.suggestions.length ? (
                <div className='mt-4 space-y-2.5'>
                  {analysis.suggestions.map((suggestion) => {
                    const checked = approvedActions.includes(suggestion.action)

                    return (
                      <label
                        key={suggestion.action}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                          checked
                            ? 'border-[#0D9488] bg-emerald-50/60 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
                        }`}
                      >
                        <input
                          type='checkbox'
                          checked={checked}
                          onChange={() => toggleAction(suggestion.action)}
                          className='mt-0.5 size-4 cursor-pointer accent-[#0D9488]'
                        />
                        <span className='min-w-0 flex-1'>
                          <span className='block text-sm font-semibold text-[#12304A]'>{suggestion.label}</span>
                          <span className='mt-1 inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600'>
                            {t('Up to')} {formatNumber(suggestion.affectedCount, formatLocale)} {t('affected value(s)')}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <p className='mt-4 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800'>
                  {t('No cleaning suggestions are needed for this dataset.')}
                </p>
              )}
            </article>

            <article className='flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div>
                <div className='flex items-center justify-between gap-2'>
                  <h2 className='text-lg font-bold text-[#12304A]'>{t('Export cleaned copy')}</h2>
                  {approvedActions.length > 0 && (
                    <span className='rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-xs font-bold text-[#0D9488]'>
                      {approvedActions.length}
                    </span>
                  )}
                </div>
                <p className='mt-1 text-sm leading-6 text-slate-500'>
                  {t(
                    'Choose an export format after approving at least one suggested action. The uploaded original remains untouched.'
                  )}
                </p>

                <div className='mt-5 grid gap-3'>
                  <button
                    type='button'
                    onClick={() => void exportCleaned('csv')}
                    disabled={!approvedActions.length || exporting}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#12304A] to-[#1d496b] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-[#163b5c] hover:to-[#0D9488] disabled:cursor-not-allowed disabled:opacity-45'
                  >
                    {exporting ? <LoaderCircle className='size-4 animate-spin' /> : <Download className='size-4' />}
                    {t('Export as CSV')}
                  </button>
                  <button
                    type='button'
                    onClick={() => void exportCleaned('xlsx')}
                    disabled={!approvedActions.length || exporting}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0D9488] bg-white px-4 py-3 text-sm font-semibold text-[#0D766D] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-45'
                  >
                    {exporting ? <LoaderCircle className='size-4 animate-spin' /> : <FileSpreadsheet className='size-4' />}
                    {t('Export as Excel')}
                  </button>
                </div>
              </div>

              <div className='mt-5 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs leading-5 text-slate-500'>
                <ShieldCheck className='mt-0.5 size-4 shrink-0 text-[#0D9488]' />
                <span>
                  {t('Uploads stay isolated from the main retail database and are never imported automatically.')}
                </span>
              </div>
            </article>
          </section>
        </>
      )}
    </main>
  )
}
