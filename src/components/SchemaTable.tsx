import type { ResultSet } from '../engine/types';
import type { TableSpec } from '../problems/schema';

interface Props {
  table: TableSpec;
  preview?: ResultSet | { error: string };
  totalRows?: number;
}

function formatCell(v: unknown): { text: string; isNull: boolean } {
  if (v === null || v === undefined) return { text: 'NULL', isNull: true };
  if (typeof v === 'bigint') return { text: v.toString(), isNull: false };
  if (v instanceof Date) return { text: v.toISOString().slice(0, 19).replace('T', ' '), isNull: false };
  if (typeof v === 'object') return { text: JSON.stringify(v), isNull: false };
  return { text: String(v), isNull: false };
}

export function SchemaTable({ table, preview, totalRows }: Props) {
  const previewIsResultSet = preview && 'columns' in preview;
  const previewIsError = preview && 'error' in preview;
  return (
    <div className="schema-table">
      <div className="schema-table-name">
        <span>{table.name}</span>
        {totalRows !== undefined && (
          <span className="schema-row-count">
            {totalRows} {totalRows === 1 ? 'row' : 'rows'}
          </span>
        )}
      </div>
      <table className="schema-grid">
        <thead>
          <tr>
            <th>column</th>
            <th>type</th>
            <th>notes</th>
          </tr>
        </thead>
        <tbody>
          {table.columns.map((c) => (
            <tr key={c.name}>
              <td>{c.name}</td>
              <td className="schema-type">{c.type}</td>
              <td className="schema-example">{c.example ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {previewIsResultSet && preview && 'columns' in preview && (
        <div className="schema-preview-block">
          <div className="schema-preview-label">
            Preview · first {preview.rows.length}
            {totalRows !== undefined && totalRows > preview.rows.length ? ` of ${totalRows}` : ''}
          </div>
          {preview.rows.length === 0 ? (
            <div className="schema-preview-empty">Table is empty.</div>
          ) : (
            <table className="schema-grid schema-data-grid">
              <thead>
                <tr>
                  {preview.columns.map((col, i) => (
                    <th key={i}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((v, j) => {
                      const { text, isNull } = formatCell(v);
                      return (
                        <td key={j} className={isNull ? 'null' : ''}>
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {previewIsError && preview && 'error' in preview && (
        <div className="schema-preview-error">
          Could not preview rows: <code>{preview.error}</code>
        </div>
      )}
      {!preview && (
        <div className="schema-preview-loading">Loading sample rows…</div>
      )}
    </div>
  );
}
