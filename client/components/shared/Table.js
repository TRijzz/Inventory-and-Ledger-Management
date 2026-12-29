'use client';

// Shared table with compact rows, thin borders, and optional striped/zebra rows.
// columns: array of header cell React nodes
// rows: array of row cell React nodes
export default function Table({ columns, rows, zebra = true, compact = true }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className={zebra && ri % 2 === 1 ? 'row-zebra' : ''}>
              {row.map((cell, ci) => (
                <td key={ci}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
