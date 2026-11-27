'use client'

import { useRef, useState } from 'react'

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useAdmin } from '@/contexts/AdminContext'
import { apiFetch } from '@/lib/api'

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

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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

      if (!response.ok) throw new Error(await responseMessage(response, 'The file could not be analyzed.'))
      const result = await response.json()

      setAnalysis(result.analysis as Analysis)
      setApprovedActions([])
      setStatus('Analysis completed using the uploaded file. The original has not been changed and no rows were imported into the business database.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The analysis failed. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  async function uploadFile(candidate?: File) {
    if (!candidate) return
    const extension = candidate.name.split('.').pop()?.toLowerCase()

    if (!['csv', 'xlsx', 'xls'].includes(extension || '')) {
      setError('Choose a CSV, XLSX, or XLS file.')

      return
    }

    if (candidate.size > 50 * 1024 * 1024) {
      setError('The file is larger than the 50 MB upload limit.')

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

      if (!response.ok) throw new Error(await responseMessage(response, 'The file could not be uploaded.'))
      const result = await response.json()
      const uploaded = result.file as UploadedFile

      setFile(uploaded)
      setKeyColumns([])
      await runAnalysis(uploaded.id, [], outlierMethod)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The upload failed. Please try again.')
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

      if (!response.ok) throw new Error(await responseMessage(response, 'The report could not be generated.'))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${file.name.replace(/\.[^.]+$/, '')}-quality-report.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The report could not be generated.')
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

      if (!response.ok) throw new Error(await responseMessage(response, 'The cleaned file could not be exported.'))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${file.name.replace(/\.[^.]+$/, '')}-cleaned.${format}`
      link.click()
      URL.revokeObjectURL(url)
      setStatus(`A cleaned ${format.toUpperCase()} copy has been downloaded. Your original upload remains unchanged.`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The cleaned file could not be exported.')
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

  if (adminLoading) {
    return (
      <div className='flex min-h-96 items-center justify-center text-[#12304A]'>
        <LoaderCircle className='mr-3 size-5 animate-spin' />
        Loading administrator access…
      </div>
    )
  }

  if (admin?.role !== 'SUPER_ADMIN') {
    return (
      <section className='mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center'>
        <ShieldCheck className='mx-auto size-10 text-amber-700' />
        <h1 className='mt-4 text-xl font-bold text-[#12304A]'>Administrator access required</h1>
        <p className='mt-2 text-sm text-slate-600'>This file validation workspace is available to super administrators only.</p>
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

  const issueChartData = Object.entries(analysis?.issueCounts || {})
    .map(([type, count]) => ({ type, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 8)

  const typeChartData = Object.entries(analysis?.typeDistribution || {}).map(([type, count]) => ({ type, count }))

  return (
    <main className='space-y-6 pb-12'>
      <header className='relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#12304A] via-[#12304A] to-[#0D9488] p-6 text-white shadow-lg sm:p-8'>
        <div className='relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
          <div className='max-w-3xl'>
            <div className='inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100'>
              <ShieldCheck className='size-4' />
              Private administrator workspace
            </div>
            <h1 className='mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl'>Data Quality &amp; File Validation</h1>
            <p className='mt-2 max-w-2xl text-sm leading-6 text-slate-200'>
              Profile real retail files, uncover data issues, approve the changes you want, and export a cleaned copy.
            </p>
          </div>
          {file && (
            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={downloadReport}
                disabled={reporting || !analysis}
                className='inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {reporting ? <LoaderCircle className='size-4 animate-spin' /> : <Download className='size-4' />}
                Quality report
              </button>
            </div>
          )}
        </div>
        <div className='absolute -right-10 -bottom-16 size-56 rounded-full bg-emerald-300/15 blur-3xl' />
      </header>

      {error && (
        <div role='alert' className='flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800'>
          <AlertCircle className='mt-0.5 size-5 shrink-0' />
          <span>{error}</span>
        </div>
      )}
      {status && (
        <div role='status' className='flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900'>
          <CheckCircle2 className='mt-0.5 size-5 shrink-0' />
          <span>{status}</span>
        </div>
      )}
      {analysis && analysis.totalIssues > 0 && (
        <div role='status' className='flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950'>
          <AlertTriangle className='mt-0.5 size-5 shrink-0' />
          <span>
            Validation warning: {formatNumber(analysis.totalIssues)} data quality issue(s) were found. Review the findings and approve any cleaning actions before exporting.
          </span>
        </div>
      )}

      <section className='grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]'>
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
          className={`rounded-2xl border-2 border-dashed p-6 transition sm:p-8 ${
            dragging ? 'border-[#0D9488] bg-emerald-50' : 'border-slate-300 bg-white'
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
            <div className='flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#0D9488]'>
              {uploading || analyzing ? <LoaderCircle className='size-7 animate-spin' /> : <UploadCloud className='size-7' />}
            </div>
            <div className='min-w-0 flex-1'>
              <h2 className='text-lg font-bold text-[#12304A]'>Upload a dataset for validation</h2>
              <p className='mt-1 text-sm leading-6 text-slate-600'>
                Drag and drop a file here, or browse from your computer. CSV, XLSX and XLS · up to 50 MB, 1,000,000 rows and 250 columns.
              </p>
              {file && (
                <div className='mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-700'>
                  <FileSpreadsheet className='size-4 text-[#0D9488]' />
                  <span className='max-w-full truncate font-semibold'>{file.name}</span>
                  <span className='text-slate-500'>{formatBytes(file.size)}</span>
                </div>
              )}
            </div>
            <button
              type='button'
              onClick={() => fileInput.current?.click()}
              disabled={uploading || analyzing}
              className='inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#12304A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d496b] disabled:cursor-not-allowed disabled:opacity-60'
            >
              <FileText className='size-4' />
              Browse files
            </button>
          </div>
        </div>

        <aside className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
          <div className='flex items-center gap-3'>
            <div className='flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600'>
              <FileCheck2 className='size-5' />
            </div>
            <div>
              <h2 className='font-bold text-[#12304A]'>Validation controls</h2>
              <p className='text-xs text-slate-500'>Choose the rules used for this file</p>
            </div>
          </div>
          <label className='mt-5 block text-sm font-semibold text-slate-700' htmlFor='outlier-method'>
            Statistical outlier method
          </label>
          <select
            id='outlier-method'
            value={outlierMethod}
            onChange={(event) => setOutlierMethod(event.target.value as typeof outlierMethod)}
            className='mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-emerald-100'
          >
            <option value='both'>IQR + Z-score</option>
            <option value='iqr'>IQR only</option>
            <option value='z_score'>Z-score only (|z| &gt; 3)</option>
          </select>
          <p className='mt-3 text-xs leading-5 text-slate-500'>
            Select one or more columns below as a unique key, then rerun the analysis to check repeated key values.
          </p>
        </aside>
      </section>

      {analyzing && (
        <div className='flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900'>
          <LoaderCircle className='size-5 animate-spin' />
          Pandas is profiling the uploaded file and checking its actual values…
        </div>
      )}

      {analysis && (
        <>
          <section aria-label='Quality KPIs' className='grid grid-cols-2 gap-4 xl:grid-cols-5'>
            {[
              { label: 'Quality score', value: `${analysis.profile.qualityScore}%`, detail: 'Based on detected issues', valueClass: scoreColor },
              { label: 'Rows', value: formatNumber(analysis.profile.rows), detail: 'Uploaded data rows', valueClass: 'text-[#12304A]' },
              { label: 'Columns', value: formatNumber(analysis.profile.columns), detail: 'Detected fields', valueClass: 'text-[#12304A]' },
              { label: 'Issues found', value: formatNumber(analysis.totalIssues), detail: `${formatNumber(analysis.displayedIssueCount)} shown`, valueClass: analysis.totalIssues ? 'text-amber-700' : 'text-emerald-700' },
              { label: 'Missing values', value: formatNumber(analysis.profile.nullValues), detail: `${formatNumber(analysis.profile.duplicateRows)} duplicate rows`, valueClass: analysis.profile.nullValues ? 'text-red-700' : 'text-emerald-700' },
            ].map((item) => (
              <article key={item.label} className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'>
                <p className='text-xs font-semibold tracking-wide text-slate-500 uppercase'>{item.label}</p>
                <p className={`mt-2 text-2xl font-extrabold ${item.valueClass}`}>{item.value}</p>
                <p className='mt-1 text-xs text-slate-500'>{item.detail}</p>
              </article>
            ))}
          </section>

          <div className='flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 sm:flex-row sm:items-start'>
            <CheckCircle2 className='mt-0.5 size-5 shrink-0' />
            <div>
              <p className='font-semibold'>Analysis is based on the uploaded file.</p>
              <p className='mt-1 text-emerald-900'>
                The original file is preserved in private storage. No uploaded records are added to the main database.
                {analysis.sheetName ? ` First worksheet analyzed: ${analysis.sheetName}.` : ''}
              </p>
            </div>
          </div>

          <section className='grid gap-5 xl:grid-cols-2'>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='mb-4'>
                <h2 className='font-bold text-[#12304A]'>Issues by type</h2>
                <p className='text-xs text-slate-500'>Counts are computed from the full dataset</p>
              </div>
              {issueChartData.length ? (
                <ResponsiveContainer width='100%' height={270}>
                  <BarChart data={issueChartData} margin={{ left: 0, right: 12, bottom: 35 }}>
                    <CartesianGrid strokeDasharray='3 3' vertical={false} />
                    <XAxis dataKey='type' angle={-25} textAnchor='end' interval={0} height={60} tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey='count' name='Issues' fill='#0D9488' radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className='flex h-[270px] items-center justify-center text-sm text-slate-500'>No issues detected in this file.</div>
              )}
            </article>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='mb-4'>
                <h2 className='font-bold text-[#12304A]'>Detected data types</h2>
                <p className='text-xs text-slate-500'>Column type distribution from Pandas profiling</p>
              </div>
              {typeChartData.length ? (
                <ResponsiveContainer width='100%' height={270}>
                  <PieChart>
                    <Pie data={typeChartData} dataKey='count' nameKey='type' cx='50%' cy='50%' outerRadius={95} label>
                      {typeChartData.map((entry, index) => (
                        <Cell key={entry.type} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className='flex h-[270px] items-center justify-center text-sm text-slate-500'>No columns to profile.</div>
              )}
            </article>
          </section>

          <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
              <div>
                <h2 className='text-lg font-bold text-[#12304A]'>Column profile &amp; key selection</h2>
                <p className='mt-1 text-sm text-slate-500'>Select one or more columns to detect non-unique records.</p>
              </div>
              <button
                type='button'
                onClick={() => file && void runAnalysis(file.id, keyColumns, outlierMethod)}
                disabled={analyzing || !file}
                className='inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {analyzing ? <LoaderCircle className='size-4 animate-spin' /> : <FileCheck2 className='size-4' />}
                Run analysis
              </button>
            </div>
            <div className='mt-5 overflow-x-auto'>
              <table className='w-full min-w-[760px] text-left text-sm'>
                <thead className='bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase'>
                  <tr>
                    <th className='px-3 py-3'>Key</th>
                    <th className='px-3 py-3'>Column</th>
                    <th className='px-3 py-3'>Inferred type</th>
                    <th className='px-3 py-3 text-right'>Unique</th>
                    <th className='px-3 py-3 text-right'>Missing</th>
                    <th className='px-3 py-3'>Sample values</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100'>
                  {analysis.columns.map((column) => (
                    <tr key={column.name} className='hover:bg-slate-50/70'>
                      <td className='px-3 py-3'>
                        <input
                          type='checkbox'
                          aria-label={`Use ${column.name} as a key`}
                          checked={keyColumns.includes(column.name)}
                          onChange={() => toggleKey(column.name)}
                          className='size-4 accent-[#0D9488]'
                        />
                      </td>
                      <td className='px-3 py-3 font-semibold text-[#12304A]'>{column.name}</td>
                      <td className='px-3 py-3 text-slate-600'>{column.dataType}</td>
                      <td className='px-3 py-3 text-right tabular-nums'>{formatNumber(column.uniqueCount)}</td>
                      <td className='px-3 py-3 text-right tabular-nums'>
                        <span className={column.nullCount ? 'font-semibold text-red-700' : 'text-slate-600'}>
                          {formatNumber(column.nullCount)} ({column.missingPercent}%)
                        </span>
                      </td>
                      <td className='max-w-64 truncate px-3 py-3 text-xs text-slate-500'>{column.samples.map(displayValue).join(', ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {keyColumns.length > 0 && (
              <p className='mt-3 text-xs text-slate-500'>Selected key: {keyColumns.join(' + ')}</p>
            )}
          </section>

          <section className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
            <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
              <div>
                <h2 className='text-lg font-bold text-[#12304A]'>Detected issues</h2>
                <p className='mt-1 text-sm text-slate-500'>Showing actual row-level findings from the uploaded file.</p>
              </div>
              <label className='text-sm font-medium text-slate-600'>
                Filter
                <select
                  value={issueFilter}
                  onChange={(event) => {
                    setIssueFilter(event.target.value)
                    setIssuePage(0)
                  }}
                  className='ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'
                >
                  <option value='all'>All issue types</option>
                  {Object.keys(analysis.issueCounts).map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>
            </div>
            {analysis.issuesTruncated && (
              <div className='mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900'>
                <AlertTriangle className='mt-0.5 size-4 shrink-0' />
                Displaying the first {formatNumber(analysis.displayedIssueCount)} findings for performance. Issue totals include the complete dataset.
              </div>
            )}
            <div className='mt-4 overflow-x-auto'>
              <table className='w-full min-w-[780px] text-left text-sm'>
                <thead className='bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase'>
                  <tr>
                    <th className='px-3 py-3'>Column</th>
                    <th className='px-3 py-3'>Row</th>
                    <th className='px-3 py-3'>Detected value</th>
                    <th className='px-3 py-3'>Issue type</th>
                    <th className='px-3 py-3'>Severity</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100'>
                  {visibleIssues.map((issue, index) => (
                    <tr key={`${issue.rowNumber}-${issue.type}-${issue.column}-${index}`} className='hover:bg-slate-50/70'>
                      <td className='px-3 py-3 font-medium text-[#12304A]'>{issue.column}</td>
                      <td className='px-3 py-3 tabular-nums text-slate-600'>{formatNumber(issue.rowNumber)}</td>
                      <td className='max-w-sm truncate px-3 py-3 font-mono text-xs text-slate-600' title={displayValue(issue.value)}>
                        {displayValue(issue.value)}
                      </td>
                      <td className='px-3 py-3 text-slate-700'>{issue.type}</td>
                      <td className='px-3 py-3'>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          issue.severity === 'Élevée'
                            ? 'bg-red-50 text-red-700'
                            : issue.severity === 'Moyenne'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {issue.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {visibleIssues.length === 0 && (
                    <tr><td colSpan={5} className='px-3 py-10 text-center text-sm text-slate-500'>No findings match this filter.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className='mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-600'>
              <span>{filteredIssues.length ? `Page ${issuePage + 1} of ${pageCount}` : 'No findings'}</span>
              <div className='flex gap-2'>
                <button
                  type='button'
                  onClick={() => setIssuePage((page) => Math.max(0, page - 1))}
                  disabled={issuePage === 0}
                  className='rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40'
                >
                  Previous
                </button>
                <button
                  type='button'
                  onClick={() => setIssuePage((page) => Math.min(pageCount - 1, page + 1))}
                  disabled={issuePage >= pageCount - 1}
                  className='rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40'
                >
                  Next
                </button>
              </div>
            </div>
          </section>

          <section className='grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]'>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <h2 className='text-lg font-bold text-[#12304A]'>Cleaning suggestions</h2>
              <p className='mt-1 text-sm text-slate-500'>Nothing is changed until you select and approve a suggestion.</p>
              {analysis.suggestions.length ? (
                <div className='mt-4 space-y-3'>
                  {analysis.suggestions.map((suggestion) => (
                    <label key={suggestion.action} className='flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-emerald-300 hover:bg-emerald-50/40'>
                      <input
                        type='checkbox'
                        checked={approvedActions.includes(suggestion.action)}
                        onChange={() => toggleAction(suggestion.action)}
                        className='mt-0.5 size-4 accent-[#0D9488]'
                      />
                      <span className='min-w-0 flex-1'>
                        <span className='block text-sm font-semibold text-[#12304A]'>{suggestion.label}</span>
                        <span className='mt-1 block text-xs text-slate-500'>Up to {formatNumber(suggestion.affectedCount)} affected value(s)</span>
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className='mt-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800'>No cleaning suggestions are needed for this dataset.</p>
              )}
            </article>
            <article className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <h2 className='text-lg font-bold text-[#12304A]'>Export cleaned copy</h2>
              <p className='mt-1 text-sm leading-6 text-slate-500'>
                Choose an export format after approving at least one suggested action. The uploaded original remains untouched.
              </p>
              <div className='mt-5 grid gap-3'>
                <button
                  type='button'
                  onClick={() => void exportCleaned('csv')}
                  disabled={!approvedActions.length || exporting}
                  className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#12304A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1d496b] disabled:cursor-not-allowed disabled:opacity-50'
                >
                  {exporting ? <LoaderCircle className='size-4 animate-spin' /> : <Download className='size-4' />}
                  Export as CSV
                </button>
                <button
                  type='button'
                  onClick={() => void exportCleaned('xlsx')}
                  disabled={!approvedActions.length || exporting}
                  className='inline-flex items-center justify-center gap-2 rounded-xl border border-[#0D9488] bg-white px-4 py-3 text-sm font-semibold text-[#0D766D] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50'
                >
                  {exporting ? <LoaderCircle className='size-4 animate-spin' /> : <FileSpreadsheet className='size-4' />}
                  Export as Excel
                </button>
              </div>
              <p className='mt-4 text-xs leading-5 text-slate-500'>
                Uploads stay isolated from the main retail database and are never imported automatically.
              </p>
            </article>
          </section>
        </>
      )}
    </main>
  )
}
