import type { ReactNode } from 'react';
import { mutedText } from '../../components/ui/styles';

export interface Column<T> {
  header: string;
  cell: (item: T) => ReactNode;
  className?: string;
}

interface ResponsiveListProps<T> {
  items: T[];
  columns: Column<T>[];
  getKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  onOpen?: (item: T) => void;
  label: string;
}

const th = `px-2.5 py-2 text-left text-[11px] font-bold uppercase tracking-wide whitespace-nowrap ${mutedText}`;
const td = 'px-2.5 py-2 align-top text-[13px]';

export function ResponsiveList<T>({ items, columns, getKey, renderCard, onOpen, label }: ResponsiveListProps<T>) {
  return (
    <>
      <div className="hidden lg:block overflow-x-auto -mx-4">
        <table className="w-full border-collapse" aria-label={label}>
          <thead className="border-b border-[#0E0D0B]/10 dark:border-white/[0.08]">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.header}
                  className={`${th} ${index === 0 ? 'pl-4' : ''} ${index === columns.length - 1 ? 'pr-4' : ''} ${column.className ?? ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={getKey(item)}
                onClick={onOpen ? () => onOpen(item) : undefined}
                className={`border-b border-[#0E0D0B]/[0.06] dark:border-white/[0.05] last:border-0 hover:bg-[#0E0D0B]/[0.03] dark:hover:bg-white/[0.03] ${
                  onOpen ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((column, index) => (
                  <td
                    key={column.header}
                    className={`${td} ${index === 0 ? 'pl-4' : ''} ${index === columns.length - 1 ? 'pr-4' : ''} ${column.className ?? ''}`}
                  >
                    {column.cell(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="lg:hidden space-y-2" aria-label={label}>
        {items.map((item) => (
          <li key={getKey(item)} className="rounded-xl border border-[#0E0D0B]/[0.08] dark:border-white/[0.06]">
            {onOpen ? (
              <button type="button" onClick={() => onOpen(item)} className="w-full text-left px-3 py-2.5 cursor-pointer">
                {renderCard(item)}
              </button>
            ) : (
              <div className="px-3 py-2.5">{renderCard(item)}</div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
