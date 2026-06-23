export function transformSubProcess(sub, nextFormData) {
  const records = Array.isArray(sub?.tables?.[Object.keys(sub.tables || {})[0]])
    ? Object.values(sub.tables)[0]
    : [];

  let fields = [];

  // 1. Prefer schema (Flutter behavior)
  if (Array.isArray(nextFormData?.Fields)) {
    fields = nextFormData.Fields
      .filter(
        f =>
          f?.tableName === Object.keys(sub.tables || {})[0] &&
          f?.tableField
      )
      .map(f => f.tableField);
  }

  // 2. fallback to data
  if (fields.length === 0 && records.length > 0) {
    fields = Object.keys(records[0]);
  }

  return {
    tableName: Object.keys(sub.tables || {})[0] || "Table",
    records,
    fields,
    primaryKeys: sub?.primaryKeys || [],
    subProcessId: sub?.subProcessId,
  };
}