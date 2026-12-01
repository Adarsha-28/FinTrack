export default function DataTable({
    columns,
    data,
    keyExtractor = (item) => item.id,
    emptyState = null,
}) {
    if (!data || data.length === 0) {
        return emptyState;
    }

    return (
        <div className="wm-card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr
                            className="border-b"
                            style={{
                                backgroundColor: "var(--bg-secondary)",
                                borderColor: "var(--border-color)",
                            }}
                        >
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider ${col.headerClassName || ""}`}
                                    style={{ color: "var(--text-secondary)" }}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, idx) => (
                            <tr
                                key={keyExtractor(row)}
                                className="transition-colors"
                                style={{
                                    borderTop:
                                        idx === 0 ? "none" : "1px solid var(--border-color)",
                                }}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-5 py-3.5 text-sm ${col.cellClassName || ""}`}
                                        style={{ color: "var(--text-primary)" }}
                                    >
                                        {col.render ? col.render(row) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
