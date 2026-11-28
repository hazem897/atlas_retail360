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
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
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

  // 1. JSON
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

  // 2. CSV
  if (format === 'csv') {
    const headers = columns.map((c) => `"${c.header.replace(/"/g, '""')}"`).join(',')

    const rows = data.map((row) =>
      columns
        .map((col) => {
          const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')
          const stringVal = String(val).replace(/"/g, '""')

          return `"${stringVal}"`
        })
        .join(',')
    )

    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n')

    triggerDownload(csvContent, `${baseFilename}_${timestamp}.csv`, 'text/csv;charset=utf-8;')

    return
  }

  // 3. TXT (format tabulaire aligné)
  if (format === 'txt') {
    const divider = '='.repeat(80)
    const headerLine = columns.map((c) => c.header.toUpperCase()).join(' | ')

    const rows = data.map((row) =>
      columns
        .map((col) => {
          const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

          return String(val)
        })
        .join(' | ')
    )

    const txtContent = `${title.toUpperCase()}\r\nDate d'exportation : ${new Date().toLocaleString()}\r\nTotal enregistrements : ${data.length}\r\n${divider}\r\n${headerLine}\r\n${divider}\r\n${rows.join('\r\n')}\r\n${divider}\r\nAtlas Retail 360`

    triggerDownload(txtContent, `${baseFilename}_${timestamp}.txt`, 'text/plain;charset=utf-8')

    return
  }

  // 4. XLS (Tableau HTML compatible Excel natif avec encodage UTF-8)
  if (format === 'xls') {
    const tableHeaders = columns.map((c) => `<th style="background-color:#12304A;color:#FFFFFF;padding:8px;border:1px solid #CBD5E1;">${c.header}</th>`).join('')

    const tableRows = data
      .map(
        (row, idx) =>
          `<tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">` +
          columns
            .map((col) => {
              const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

              return `<td style="padding:6px;border:1px solid #CBD5E1;">${String(val)}</td>`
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

  // 5. PDF (Impression / Sauvegarde PDF avec mise en page stylisée propre)
  if (format === 'pdf') {
    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      alert('Veuillez autoriser les fenêtres pop-up pour générer le PDF.')

      return
    }

    const tableHeaders = columns.map((c) => `<th style="padding:10px 12px;background:#12304a;color:#ffffff;text-align:left;font-size:12px;border:1px solid #e2e8f0;">${c.header}</th>`).join('')

    const tableRows = data
      .map(
        (row, idx) =>
          `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">` +
          columns
            .map((col) => {
              const val = col.format ? col.format(row[col.key], row) : (row[col.key] ?? '')

              return `<td style="padding:8px 12px;font-size:11px;border:1px solid #e2e8f0;color:#1e293b;">${String(val)}</td>`
            })
            .join('') +
          '</tr>'
      )
      .join('')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title} - Atlas Retail 360</title>
          <style>
            @page { size: auto; margin: 15mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #0f172a; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0d9488; padding-bottom: 12px; margin-bottom: 20px; }
            .brand { font-size: 20px; font-weight: 800; color: #12304a; }
            .meta { font-size: 11px; color: #64748b; text-align: right; }
            h1 { font-size: 16px; margin: 0 0 16px; color: #12304a; font-weight: 700; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            .footer { margin-top: 24px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">Atlas Retail <span style="color:#0d9488;">360</span></div>
            <div class="meta">
              Document généré le : ${new Date().toLocaleString()}<br />
              Total enregistrements : ${data.length}
            </div>
          </div>
          <h1>${title}</h1>
          <table>
            <thead><tr>${tableHeaders}</tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
          <div class="footer">
            Atlas Retail 360 &bull; Plateforme Sécurisée &bull; Export Officiel
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }
}
