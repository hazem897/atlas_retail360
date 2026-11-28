'use client'

import React from 'react'

import { Download, FileText, FileSpreadsheet, FileCode, Printer, ChevronDown } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { exportData, type ExportFormat, type ColumnDefinition } from '@/lib/export-utils'

interface ExportDropdownProps<T extends Record<string, any>> {
  data: T[]
  columns: ColumnDefinition<T>[]
  filename: string
  title: string
  label?: string
}

export function ExportDropdown<T extends Record<string, any>>({
  data,
  columns,
  filename,
  title,
  label = 'Télécharger',
}: ExportDropdownProps<T>) {
  const handleExport = (format: ExportFormat) => {
    exportData(data, columns, filename, format, title)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]'
        aria-label={`Exporter ${title}`}
      >
        <Download className='size-3.5 text-[#0D9488]' />
        <span>{label}</span>
        <ChevronDown className='size-3 text-slate-400' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40 bg-white p-1 shadow-lg border border-slate-200 rounded-lg'>
        <DropdownMenuItem
          onClick={() => handleExport('pdf')}
          className='flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-100 rounded'
        >
          <Printer className='size-3.5 text-rose-500' />
          <span>Format PDF (.pdf)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport('xls')}
          className='flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-100 rounded'
        >
          <FileSpreadsheet className='size-3.5 text-emerald-600' />
          <span>Excel (.xls)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport('csv')}
          className='flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-100 rounded'
        >
          <FileSpreadsheet className='size-3.5 text-blue-500' />
          <span>Tableur CSV (.csv)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport('txt')}
          className='flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-100 rounded'
        >
          <FileText className='size-3.5 text-slate-600' />
          <span>Texte brut (.txt)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleExport('json')}
          className='flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-slate-100 rounded'
        >
          <FileCode className='size-3.5 text-amber-500' />
          <span>Format JSON (.json)</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
