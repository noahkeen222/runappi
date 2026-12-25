export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatNumber(value, suffix = '') {
  if (value === null || value === undefined) return '—';
  return `${value.toLocaleString()}${suffix}`;
}

export function sortByTimestampAsc(records) {
  return [...records].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );
}

export function sortByTimestampDesc(records) {
  return [...records].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

export function latestRecord(records) {
  return sortByTimestampDesc(records)[0] ?? null;
}

export function labelize(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}
