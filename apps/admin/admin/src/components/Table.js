'use client';

export default function Table({ columns, data, onRowClick }) {
  return (
    <div className="overflow-x-auto -mx-3 md:mx-0">
      <div className="inline-block min-w-full align-middle">
        <table className="wp-list-table w-full">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className="text-left px-3 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                onClick={() => onRowClick && onRowClick(row)}
                className="cursor-pointer"
              >
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className="px-3 py-2.5 text-sm text-[var(--text-primary)] whitespace-nowrap">
                    {column.render ? column.render(row) : row[column.accessor]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="text-center py-12 text-[var(--text-secondary)] bg-[var(--bg-card)]">
          <div className="text-4xl mb-3 opacity-30">📭</div>
          <p className="text-sm">No data available</p>
        </div>
      )}
    </div>
  );
}
