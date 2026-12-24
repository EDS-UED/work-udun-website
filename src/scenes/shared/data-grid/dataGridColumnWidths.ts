/** Showcase DataGrid 列宽真源（dataGridPreviewData · DATA_GRID_COLUMN_TYPE_META）。 */
export const DATA_GRID_COLUMN_WIDTH = {
  index: 64,
  amount: 280,
  time: 192,
  address: 430,
  sender: 430,
  receiver: 430,
  hash: 430,
  serial: 192,
  initiator: 220,
  fee: 124,
  status: 116,
  network: 200,
  callback: 210,
  ip: 114,
  custom: 160,
} as const;

export function parseDataListMinWidthPx(minWidth: string | undefined, fallback = 160): number {
  const parsed = Number(String(minWidth ?? '').replace(/px$/i, '').trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.max(96, Math.round(parsed));
}
