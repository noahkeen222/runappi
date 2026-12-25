import {
  buildTimeSeries,
  destroyCharts,
  renderAreaChart,
  renderLineChart,
} from '../lib/charts.js';
import { formatDate, formatNumber, sortByTimestampAsc } from '../lib/format.js';
import { mountGrid } from '../lib/grid.js';
import { renderLoading, renderPageHeader, renderStateCard } from '../components/shell.js';

const WORKOUT_METRICS = [
  { key: 'steps', label: 'Steps', suffix: '', chart: 'area' },
  { key: 'running_power', label: 'Running Power', suffix: ' W', chart: 'line' },
  { key: 'vo2_max', label: 'VO2 Max', suffix: ' ml/kg/min', chart: 'line' },
  { key: 'resting_energy', label: 'Resting Energy', suffix: ' kcal', chart: 'line' },
  { key: 'active_energy', label: 'Active Energy', suffix: ' kcal', chart: 'line' },
];

let chartInstances = [];

export function renderMetricsPage(records) {
  const sorted = sortByTimestampAsc(records);

  if (!sorted.length) {
    return `
      ${renderPageHeader({
        eyebrow: 'Progress',
        title: 'Metrics',
        lead: 'Workout and biometric trends will chart here as daily snapshots accumulate.',
      })}
      ${renderStateCard({
        title: 'No metrics to chart',
        message: 'Sync at least one daily metric entry to see trends over time.',
        variant: 'info',
      })}
    `;
  }

  return `
    ${renderPageHeader({
      eyebrow: 'Progress',
      title: 'Metrics',
      lead: 'Workout metrics tracked over time with ApexCharts, plus a summary grid of recent entries.',
    })}

    <section class="grid gap-4 md:grid-cols-2">
      ${WORKOUT_METRICS.map(
        (metric, index) => `
        <article class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <div id="metric-chart-${index}" class="min-h-[280px]"></div>
          </div>
        </article>
      `,
      ).join('')}
    </section>
  `;
}

export function mountMetricsCharts(records) {
  destroyCharts(chartInstances);
  chartInstances = [];

  const sorted = sortByTimestampAsc(records);

  WORKOUT_METRICS.forEach((metric, index) => {
    const container = document.querySelector(`#metric-chart-${index}`);
    if (!container) return;

    const points = buildTimeSeries(sorted, (record) => record.workout_biometrics?.[metric.key] ?? null)
      .filter((point) => point.y !== null && point.y !== undefined);

    const series = [{ name: metric.label, data: points }];
    const chart =
      metric.chart === 'area'
        ? renderAreaChart(container, {
            title: metric.label,
            series,
            ySuffix: metric.suffix,
          })
        : renderLineChart(container, {
            title: metric.label,
            series,
            ySuffix: metric.suffix,
          });

    chartInstances.push(chart);
  });
}

export function renderMetricsLoading() {
  return `
    ${renderPageHeader({
      eyebrow: 'Progress',
      title: 'Metrics',
      lead: 'Loading workout trends and summary data.',
    })}
    ${renderLoading('Loading metrics')}
  `;
}

export function renderMetricsError(error) {
  return `
    ${renderPageHeader({
      eyebrow: 'Progress',
      title: 'Metrics',
      lead: 'We could not load your metrics.',
    })}
    ${renderStateCard({
      title: 'Unable to load metrics',
      message: error.message,
      variant: 'error',
    })}
  `;
}

export function cleanupMetricsPage() {
  destroyCharts(chartInstances);
  chartInstances = [];
}
