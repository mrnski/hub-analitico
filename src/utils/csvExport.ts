/**
 * Exporta um array de objetos para CSV compatível com Excel em PT-BR
 * (UTF-8 com BOM e separador ponto e vírgula).
 */
export function downloadCsv<T extends Record<string, string | number>>(
  filename: string,
  headers: { key: keyof T; label: string }[],
  rows: T[],
): void {
  const escapeCell = (val: string | number): string => {
    const str = String(val ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map((h) => escapeCell(h.label)).join(';');
  const dataLines = rows.map((row) => headers.map((h) => escapeCell(row[h.key])).join(';'));
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
