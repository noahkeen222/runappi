const METRICS_URL = '/api/daily-metrics';

export async function fetchDailyMetrics() {
  const response = await fetch(METRICS_URL);

  if (!response.ok) {
    throw new Error(`Failed to load daily metrics (${response.status})`);
  }

  return response.json();
}

export async function fetchDailyMetric(batchId) {
  const response = await fetch(`${METRICS_URL}/${batchId}`);

  if (!response.ok) {
    throw new Error(`Failed to load daily metric ${batchId} (${response.status})`);
  }

  return response.json();
}
