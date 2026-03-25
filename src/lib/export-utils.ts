/**
 * Export utilities for CSV and PDF generation
 */

type ExportColumn = { header: string; accessor: (row: any) => string | number };

export function exportToCSV(filename: string, columns: ExportColumn[], data: any[]) {
  const separator = ";";
  const header = columns.map(c => `"${c.header}"`).join(separator);
  const rows = data.map(row =>
    columns.map(c => {
      const val = c.accessor(row);
      return `"${String(val ?? "").replace(/"/g, '""')}"`;
    }).join(separator)
  );
  const csv = "\uFEFF" + [header, ...rows].join("\n"); // BOM for Excel
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `${filename}.csv`);
}

export function exportToPDF(title: string, columns: ExportColumn[], data: any[]) {
  const html = `
    <!DOCTYPE html>
    <html><head>
      <meta charset="utf-8"/>
      <title>${title}</title>
      <style>
        body { font-family: -apple-system, sans-serif; padding: 32px; color: #1a1a2e; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .meta { font-size: 12px; color: #666; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th { background: #f1f5f9; text-align: left; padding: 8px 12px; border-bottom: 2px solid #e2e8f0; font-weight: 600; text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px; }
        td { padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }
        tr:nth-child(even) td { background: #fafafa; }
        @media print { body { padding: 0; } }
      </style>
    </head><body>
      <h1>${title}</h1>
      <p class="meta">Exporté le ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })} — ${data.length} entrées</p>
      <table>
        <thead><tr>${columns.map(c => `<th>${c.header}</th>`).join("")}</tr></thead>
        <tbody>${data.map(row => `<tr>${columns.map(c => `<td>${c.accessor(row) ?? "—"}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </body></html>
  `;
  const w = window.open("", "_blank");
  if (w) {
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 300);
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
