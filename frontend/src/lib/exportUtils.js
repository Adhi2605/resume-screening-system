import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const CSV_HEADERS = ['Candidate Name', 'Email', 'Job Title', 'Match Score', 'Recommendation', 'Missing Skills', 'Analyzed Date']

function csvEscape(value) {
  const str = String(value ?? '')
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

export function exportAnalysesToCsv(rows, filename = 'ai-analysis-results.csv') {
  const lines = [CSV_HEADERS.join(',')]
  rows.forEach((r) => {
    lines.push([
      csvEscape(r.candidateName), csvEscape(r.candidateEmail), csvEscape(r.jobTitle),
      csvEscape(`${r.matchScore}%`), csvEscape(r.recommendation), csvEscape(r.missingSkills),
      csvEscape(new Date(r.analyzedAt).toLocaleDateString()),
    ].join(','))
  })

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function exportAnalysesToPdf(rows, filename = 'ai-analysis-results.pdf') {
  const doc = new jsPDF({ orientation: 'landscape' })
  doc.setFontSize(14)
  doc.text('AI Resume Screening — Analysis Results', 14, 15)
  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 21)

  autoTable(doc, {
    startY: 26,
    head: [['Candidate', 'Email', 'Job Title', 'Score', 'Recommendation', 'Missing Skills', 'Analyzed']],
    body: rows.map((r) => [
      r.candidateName || '—', r.candidateEmail || '—', r.jobTitle || '—',
      `${r.matchScore}%`, r.recommendation, r.missingSkills || '—',
      new Date(r.analyzedAt).toLocaleDateString(),
    ]),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  })

  doc.save(filename)
}

/** Generic CSV export for any report table: array of {header, key} columns + row objects. */
export function exportRowsToCsv(columns, rows, filename = 'report.csv') {
  const lines = [columns.map((c) => c.header).join(',')]
  rows.forEach((row) => {
    lines.push(columns.map((c) => csvEscape(row[c.key])).join(','))
  })
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Generic PDF export for any report table: array of {header, key} columns + row objects. */
export function exportRowsToPdf(title, columns, rows, filename = 'report.pdf') {
  const doc = new jsPDF({ orientation: 'landscape' })
  doc.setFontSize(14)
  doc.text(title, 14, 15)
  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 21)

  autoTable(doc, {
    startY: 26,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => row[c.key] ?? '—')),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  })

  doc.save(filename)
}
