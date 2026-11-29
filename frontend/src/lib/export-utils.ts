import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

export type ExportFormat = 'csv' | 'txt' | 'json' | 'xls' | 'pdf'

export interface ColumnDefinition<T> {
  header: string
  key: keyof T | string
  format?: (value: any, row: T) => string
}

function triggerDownload(content: BlobPart, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.setAttribute('download', filename)
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()

  setTimeout(() => {
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, 200)
}

export function exportData<T extends Record<string, any>>(
  data: T[],
  columns: ColumnDefinition<T>[],
  baseFilename: string,
  format: ExportFormat,
  title: string = 'Rapport'
) {
  if (!data || data.length === 0) {
    alert('Aucune donnée à exporter.')

    return
  }

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

  // 1. JSON (Téléchargement direct du fichier .json)
  if (format === 'json') {
    const formattedData = data.map((row) => {
      const obj: Record<string, any> = {}

      columns.forEach((col) => {
        const val = row[col.key]

        obj[col.header] = col.format ? col.format(val, row) : val
      })

      return obj
    })

    const jsonStr = JSON.stringify(formattedData, null, 2)

    triggerDownload(jsonStr, `${baseFilename}_${timestamp}.json`, 'application/json;charset=utf-8')

    return
  }

  // 2. CSV (Téléchargement direct du fichier .csv avec encodage UTF-8)
  if (format === 'csv') {
    const headers = columns.map((c) => `"${c.header.replace(/"/g, '""')}"`).join(';')

    const rows = data.map((row) =>
      columns
        .map((col) => {
          const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')
          const stringVal = String(val).replace(/"/g, '""')

          return `"${stringVal}"`
        })
        .join(';')
    )

    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n')

    triggerDownload(csvContent, `${baseFilename}_${timestamp}.csv`, 'text/csv;charset=utf-8;')

    return
  }

  // 3. TXT (Téléchargement direct du fichier .txt structuré)
  if (format === 'txt') {
    const divider = '='.repeat(85)
    const headerLine = columns.map((c) => c.header.toUpperCase()).join('  |  ')

    const rows = data.map((row) =>
      columns
        .map((col) => {
          const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

          return String(val)
        })
        .join('  |  ')
    )

    const txtContent = `${title.toUpperCase()}\r\nExporté le : ${new Date().toLocaleString()}\r\nTotal enregistrements : ${data.length}\r\n${divider}\r\n${headerLine}\r\n${divider}\r\n${rows.join('\r\n')}\r\n${divider}\r\nAtlas Retail 360`

    triggerDownload(txtContent, `${baseFilename}_${timestamp}.txt`, 'text/plain;charset=utf-8')

    return
  }

  // 4. XLS (Téléchargement direct du fichier .xls lisible nativement par Excel)
  if (format === 'xls') {
    const tableHeaders = columns
      .map((c) => `<th style="background-color:#12304A;color:#FFFFFF;padding:8px 12px;border:1px solid #CBD5E1;">${c.header}</th>`)
      .join('')

    const tableRows = data
      .map(
        (row, idx) =>
          `<tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">` +
          columns
            .map((col) => {
              const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

              return `<td style="padding:6px 10px;border:1px solid #CBD5E1;">${String(val)}</td>`
            })
            .join('') +
          '</tr>'
      )
      .join('')

    const xlsHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>${title}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
      </head>
      <body>
        <h2>${title} - Atlas Retail 360</h2>
        <p>Exporté le : ${new Date().toLocaleString()}</p>
        <table border="1" cellspacing="0" cellpadding="4">
          <thead><tr>${tableHeaders}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
      </html>
    `

    triggerDownload(xlsHtml, `${baseFilename}_${timestamp}.xls`, 'application/vnd.ms-excel;charset=utf-8')

    return
  }

  // 5. PDF (Génération et téléchargement DIRECT du fichier .pdf sans pop-up)
  if (format === 'pdf') {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    // En-tête Atlas Retail 360
    doc.setFillColor(18, 48, 74) // #12304A
    doc.rect(0, 0, 210, 24, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(255, 255, 255)
    doc.text('Atlas Retail 360', 14, 13)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(45, 212, 191) // Teal
    doc.text('SPORT. PLUS LOIN ENSEMBLE.', 14, 18)

    doc.setFontSize(8)
    doc.setTextColor(203, 213, 225)
    doc.text(`Document exporté le ${new Date().toLocaleString()}`, 210 - 14, 15, { align: 'right' })

    // Titre du document
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(18, 48, 74)
    doc.text(title, 14, 34)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(100, 116, 139)
    doc.text(`Total des enregistrements : ${data.length}`, 14, 40)

    // Tableau des données
    const tableHead = [columns.map((c) => c.header)]

    const tableBody = data.map((row) =>
      columns.map((col) => {
        const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

        return String(val)
      })
    )

    autoTable(doc, {
      startY: 44,
      head: tableHead,
      body: tableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [18, 48, 74],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: 'bold',
        halign: 'left',
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
        cellPadding: 2.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, bottom: 20 },
      didDrawPage: (hookData) => {
        // Pied de page sur chaque page
        const pageCount = doc.internal.pages.length - 1
        const currentPage = hookData.pageNumber

        doc.setFontSize(8)
        doc.setTextColor(148, 163, 184)
        doc.text('Atlas Retail 360 - Document d\'audit et sécurité confidentiel', 14, 290)
        doc.text(`Page ${currentPage} sur ${pageCount}`, 210 - 14, 290, { align: 'right' })
      },
    })

    // Téléchargement automatique direct du fichier .pdf
    doc.save(`${baseFilename}_${timestamp}.pdf`)
  }
}
