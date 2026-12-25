import {
  displayValue,
  formatDateTime,
  formatNumber,
  labelize,
  sortByTimestampDesc,
} from '../lib/format.js';
import { renderLoading, renderPageHeader, renderStateCard } from '../components/shell.js';

const SECTIONS = [

  {
    title: 'Static Biometrics',
    accessor: (record) => record.static_biometrics,
    fields: ['height'],
    formatters: {
      height: (value) => (value == null ? '—' : `${value.toFixed(2)} ft`),
    },
  },
  {
    title: 'Physiological Biometrics',
    accessor: (record) => record.physiological_biometrics,
    fields: ['weight', 'sleep', 'resting_heart_rate', 'heart_rate_variabillity'],
    formatters: {
      weight: (value) => formatNumber(value, ' lbs'),
      sleep: (value) => formatNumber(value, ' min'),
      resting_heart_rate: (value) => formatNumber(value, ' bpm'),
      heart_rate_variabillity: (value) => formatNumber(value, ' ms'),
    },
  },
  {
    title: 'Workout Biometrics',
    accessor: (record) => record.workout_biometrics,
    fields: ['steps', 'active_energy', 'resting_energy', 'vo2_max', 'running_power'],
    formatters: {
      active_energy: (value) => formatNumber(value, ' kcal'),
      resting_energy: (value) => formatNumber(value, ' kcal'),
      vo2_max: (value) => (value == null ? '—' : `${value} ml/kg/min`),
      running_power: (value) => formatNumber(value, ' W'),
    },
  },
  {
    title: 'Survey',
    accessor: (record) => record.survey,
    fields: [
      'energy',
      'diet',
      'soreness',
      'sleep_quality',
      'physical',
      'mood',
      'illness',
      'notes',
    ],
  },
];

function renderDetailSections(record) {
  return SECTIONS.map((section) => {
    const data = section.accessor(record) ?? {};

    return `
      <section class="rounded-box bg-base-100 p-6 shadow-sm">
        <h2 class="mb-4 text-xl font-semibold">${section.title}</h2>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          ${section.fields
            .map((field) => {
              const raw = data[field];
              const formatted = section.formatters?.[field]
                ? section.formatters[field](raw)
                : displayValue(raw);

              return `
                <div class="rounded-box bg-base-200 p-4">
                  <p class="text-xs font-medium uppercase text-base-content/60">${labelize(field)}</p>
                  <p class="mt-1 text-lg font-semibold">${formatted}</p>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }).join('');
}

export function renderDetailPage(records, selectedBatchId) {
  const sorted = sortByTimestampDesc(records);

  if (!sorted.length) {
    return `
      ${renderPageHeader({
        eyebrow: 'Training',
        title: 'Detailed View',
        lead: 'Select a daily metric record to inspect the full survey and biometric breakdown.',
      })}
      ${renderStateCard({
        title: 'No records available',
        message: 'Add a daily metric entry to inspect detailed survey and biometric data.',
        variant: 'info',
      })}
    `;
  }

  const activeId = selectedBatchId ?? sorted[0].batch_id;
  const activeRecord = sorted.find((record) => record.batch_id === activeId) ?? sorted[0];

  return `
    ${renderPageHeader({
      eyebrow: 'Training',
      title: 'Detailed View',
      lead: 'Full breakdown of survey responses and biometric readings for a selected day.',
    })}

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <label class="form-control w-full max-w-md">
        <div class="label">
          <span class="label-text font-medium">Select daily record</span>
        </div>
        <select id="detail-record-select" class="select select-bordered w-full">
          ${sorted
            .map(
              (record) => `
            <option value="${record.batch_id}" ${record.batch_id === activeRecord.batch_id ? 'selected' : ''}>
              ${formatDateTime(record.timestamp)} (Batch ${record.batch_id})
            </option>
          `,
            )
            .join('')}
        </select>
      </label>
    </section>

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-medium uppercase text-base-content/60">Batch ID</p>
          <p class="text-2xl font-bold">${activeRecord.batch_id}</p>
        </div>
        <div>
          <p class="text-sm font-medium uppercase text-base-content/60">Timestamp</p>
          <p class="text-2xl font-bold">${formatDateTime(activeRecord.timestamp)}</p>
        </div>
      </div>
    </section>

    <div id="detail-sections">
      ${renderDetailSections(activeRecord)}
    </div>
  `;
}

export function bindDetailPage(onSelect) {
  const select = document.querySelector('#detail-record-select');
  if (!select) return;

  select.addEventListener('change', () => {
    onSelect(Number(select.value));
  });
}

export function renderDetailLoading() {
  return `
    ${renderPageHeader({
      eyebrow: 'Training',
      title: 'Detailed View',
      lead: 'Loading detailed daily metric records.',
    })}
    ${renderLoading('Loading records')}
  `;
}

export function renderDetailError(error) {
  return `
    ${renderPageHeader({
      eyebrow: 'Training',
      title: 'Detailed View',
      lead: 'We could not load detailed records.',
    })}
    ${renderStateCard({
      title: 'Unable to load records',
      message: error.message,
      variant: 'error',
    })}
  `;
}
