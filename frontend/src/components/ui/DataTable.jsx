import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, ChevronsUpDown, Download } from 'lucide-react';
import Button from './Button';

export default function DataTable({
  columns = [],
  data = [],
  searchPlaceholder = 'Search records...',
  pageSize = 10,
  enableDownload = true,
  downloadFilename,
  csvFilename,
  searchable = true,
  actions,
  emptyMessage = 'No records found.'
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const exportFilename = csvFilename || downloadFilename || 'export_data';

  // Normalize column definitions
  const normalizedColumns = useMemo(() => {
    return columns.map(col => {
      const fieldKey = col.key || col.accessor || '';
      const fieldTitle = col.label || col.header || fieldKey;
      return {
        ...col,
        _key: fieldKey,
        _title: fieldTitle
      };
    });
  }, [columns]);

  // Filtering
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const lower = searchTerm.toLowerCase();
    return (data || []).filter(item =>
      normalizedColumns.some(col => {
        const val = col._key ? item[col._key] : undefined;
        return val !== undefined && val !== null && String(val).toLowerCase().includes(lower);
      })
    );
  }, [data, searchTerm, normalizedColumns]);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortDirection === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [filteredData, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (fieldKey) => {
    if (!fieldKey) return;
    if (sortColumn === fieldKey) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(fieldKey);
      setSortDirection('asc');
    }
  };

  const handleDownloadCsv = () => {
    if (!sortedData.length) return;
    const headers = normalizedColumns.map(c => `"${c._title}"`).join(',');
    const rows = sortedData.map(item =>
      normalizedColumns.map(c => {
        const val = c._key ? item[c._key] : '';
        return `"${String(val ?? '').replace(/"/g, '""')}"`;
      }).join(',')
    );
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportFilename}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Header controls: Search & Export */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {searchable ? (
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 text-slate-900 dark:text-slate-100"
            />
          </div>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-2">
          {enableDownload && sortedData.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              onClick={handleDownloadCsv}
            >
              Export CSV
            </Button>
          )}
          {actions}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-400">
            <tr>
              {normalizedColumns.map((col, idx) => (
                <th
                  key={col._key || idx}
                  onClick={() => col.sortable !== false && col._key && handleSort(col._key)}
                  className={`px-4 py-3.5 select-none ${col.sortable !== false && col._key ? 'cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800' : ''} ${col.className || ''}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col._title}</span>
                    {col.sortable !== false && col._key && (
                      <span className="text-slate-400">
                        {sortColumn === col._key ? (
                          sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronsUpDown className="w-3.5 h-3.5" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIdx) => (
                <tr key={row.id || rowIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {normalizedColumns.map((col, colIdx) => {
                    const cellVal = col._key ? row[col._key] : undefined;
                    let renderedContent;

                    if (typeof col.render === 'function') {
                      try {
                        // If column was specified with accessor (like in MySyllabi: render(val, row))
                        if (col.accessor && !col.key) {
                          renderedContent = col.render(cellVal, row);
                        } else {
                          // All other pages specify key and expect render(row, cellVal)
                          renderedContent = col.render(row, cellVal);
                        }
                      } catch (err) {
                        console.error('Error rendering table cell:', err);
                        renderedContent = cellVal ?? '—';
                      }
                    } else {
                      renderedContent = cellVal ?? '—';
                    }

                    return (
                      <td key={col._key || colIdx} className={`px-4 py-3.5 ${col.className || ''}`}>
                        {renderedContent}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={normalizedColumns.length || 1} className="px-4 py-10 text-center text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>
            Showing <b className="text-slate-800 dark:text-slate-200">{(currentPage - 1) * pageSize + 1}</b> to{' '}
            <b className="text-slate-800 dark:text-slate-200">
              {Math.min(currentPage * pageSize, sortedData.length)}
            </b>{' '}
            of <b className="text-slate-800 dark:text-slate-200">{sortedData.length}</b> records
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            >
              Previous
            </Button>
            <span className="px-2">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
