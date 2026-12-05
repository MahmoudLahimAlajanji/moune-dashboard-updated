export default function DataTable({ columns, data, emptyMessage = 'لا توجد بيانات مطابقة.' }) {
  if (!data.length) return <p className="panel empty">{emptyMessage}</p>;
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="جدول البيانات">
    <table>
      <thead><tr>{columns.map(({ header }) => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{data.map((row, index) => <tr key={row.id ?? index}>
        {columns.map(({ header, accessor }) => <td key={header}>{accessor(row) ?? '—'}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
