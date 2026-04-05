/**
 * Convert an array of expense objects to a CSV string and trigger download.
 * @param {Array}  expenses  - array of expense objects
 * @param {string} filename  - download filename (without extension)
 */
export function exportToCSV(expenses, filename = 'expenses') {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount (₹)', 'Notes'];

  const rows = expenses.map((e) => [
    new Date(e.date).toLocaleDateString('en-IN'),
    `"${e.description.replace(/"/g, '""')}"`,
    e.category,
    e.type,
    Number(e.amount).toFixed(2),
    `"${(e.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href     = url;
  link.download  = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Format number as Indian Rupee string.
 */
export const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
