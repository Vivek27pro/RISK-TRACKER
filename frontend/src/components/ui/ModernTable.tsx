import React from 'react';
import { motion } from 'framer-motion';
import { ScrollableTableContainer } from './ScrollableTableContainer';

interface Column<T> {
  key: string;
  header: string;
  headerAlign?: 'left' | 'center' | 'right';
  render: (row: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface ModernTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string | number;
  maxHeight?: string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T, index: number) => string;
  className?: string;
}

export function ModernTable<T>({
  columns,
  data,
  keyExtractor,
  maxHeight = '420px',
  emptyMessage = 'No data found.',
  onRowClick,
  rowClassName,
  className = '',
}: ModernTableProps<T>) {
  const alignClass = (align?: 'left' | 'center' | 'right') =>
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  return (
    <div className={`rounded-2xl overflow-hidden border border-slate-100 ${className}`}>
      <ScrollableTableContainer maxHeight={maxHeight}>
        <table className="w-full text-sm">
          <thead className="bg-slate-50/95 backdrop-blur-sm sticky top-0 z-10">
            <tr className="border-b border-slate-100/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider ${alignClass(col.headerAlign ?? col.align)}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-50">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center text-slate-400 text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <motion.tr
                  key={keyExtractor(row, idx)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: idx * 0.015 }}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`
                    group transition-colors
                    ${onRowClick ? 'cursor-pointer' : ''}
                    hover:bg-slate-50/80
                    even:bg-slate-50/20
                    ${rowClassName ? rowClassName(row, idx) : ''}
                  `}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-5 py-3.5 ${alignClass(col.align)}`}
                    >
                      {col.render(row, idx)}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </ScrollableTableContainer>
    </div>
  );
}
