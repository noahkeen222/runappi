import ApexCharts from 'apexcharts';

const CHART_COLORS = [
  'var(--color-primary)',
  'var(--color-secondary)',
  'var(--color-accent)',
  'var(--color-info)',
  'var(--color-success)',
  'var(--color-warning)',
];

export function destroyCharts(instances) {
  instances.forEach((chart) => {
    if (chart && typeof chart.destroy === 'function') {
      chart.destroy();
    }
  });
}

export function buildTimeSeries(records, accessor) {
  return records.map((record) => ({
    x: new Date(record.timestamp).getTime(),
    y: accessor(record),
  }));
}

export function renderLineChart(container, { title, series, ySuffix = '' }) {
  const options = {
    chart: {
      type: 'line',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'inherit',
    },
    colors: CHART_COLORS,
    stroke: { curve: 'smooth', width: 2 },
    dataLabels: { enabled: false },
    title: {
      text: title,
      align: 'left',
      style: { fontSize: '14px', fontWeight: 600 },
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false },
    },
    yaxis: {
      labels: {
        formatter: (value) => {
          if (value === null || value === undefined) return '';
          return `${Math.round(value)}${ySuffix}`;
        },
      },
    },
    tooltip: {
      x: { format: 'MMM d, yyyy' },
      y: {
        formatter: (value) => {
          if (value === null || value === undefined) return '—';
          return `${value.toLocaleString()}${ySuffix}`;
        },
      },
    },
    series,
    noData: { text: 'No data yet' },
  };

  const chart = new ApexCharts(container, options);
  chart.render();
  return chart;
}

export function renderAreaChart(container, { title, series, ySuffix = '' }) {
  const options = {
    chart: {
      type: 'area',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'inherit',
    },
    colors: CHART_COLORS,
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: { opacityFrom: 0.35, opacityTo: 0.05 },
    },
    dataLabels: { enabled: false },
    title: {
      text: title,
      align: 'left',
      style: { fontSize: '14px', fontWeight: 600 },
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false },
    },
    yaxis: {
      labels: {
        formatter: (value) => {
          if (value === null || value === undefined) return '';
          return `${Math.round(value)}${ySuffix}`;
        },
      },
    },
    tooltip: {
      x: { format: 'MMM d, yyyy' },
      y: {
        formatter: (value) => {
          if (value === null || value === undefined) return '—';
          return `${value.toLocaleString()}${ySuffix}`;
        },
      },
    },
    series,
    noData: { text: 'No data yet' },
  };

  const chart = new ApexCharts(container, options);
  chart.render();
  return chart;
}
