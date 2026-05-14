import { cn } from '../../lib/utils'

interface Column<T> {
  key: keyof T | string
  header: string
  className?: string
  render?: (value: unknown, row: T, index: number) => React.ReactNode
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (row: T, index: number) => string
  onRowClick?: (row: T) => void
  className?: string
  emptyMessage?: string
}

export function Table<T>({ columns, data, keyExtractor, onRowClick, className, emptyMessage = 'No data found' }: TableProps<T>) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/6">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className={cn('px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap', col.className)}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/4">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={keyExtractor(row, i)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'transition-colors duration-100',
                  onRowClick && 'cursor-pointer hover:bg-white/3'
                )}
              >
                {columns.map((col) => {
                  const value = (row as Record<string, unknown>)[String(col.key)]
                  return (
                    <td key={String(col.key)} className={cn('px-4 py-3 text-slate-300', col.className)}>
                      {col.render ? col.render(value, row, i) : String(value ?? '')}
                    </td>
                  )
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
