import { formatDate, formatDateTime, formatNumber, labelize } from '../lib/format.js';
import { mountGrid } from '../lib/grid.js';
import { renderLoading, renderPageHeader, renderStateCard } from '../components/shell.js';

const TABLE_OPTIONS = [
  { id: 'batch_info', label: 'Batch Info' },
  { id: 'survey', label: 'Survey' },
  { id: 'physiological_biometrics', label: 'Physiological Biometrics' },
  { id: 'static_biometrics', label: 'Static Biometrics' },
  { id: 'workout_biometrics', label: 'Workout Biometrics' },
  { id: 'combined', label: 'Combined Daily View' },
];

const DEFAULT_FILTERS = {
  search: '',
  dateFrom: '',
  dateTo: '',
  hasSteps: 'any',
  energy: 'any',
  soreness: 'any',
  includeNulls: true,
  selectedFields: [],
};

let currentTableId = 'combined';
let currentFilters = { ...DEFAULT_FILTERS };

function flattenRecord(record) {
  return {
    batch_id: record.batch_id,
    timestamp: record.timestamp,
    date: formatDate(record.timestamp),
    datetime: formatDateTime(record.timestamp),
    energy: record.survey?.energy ?? null,
    diet: record.survey?.diet ?? null,
    soreness: record.survey?.soreness ?? null,
    sleep_quality: record.survey?.sleep_quality ?? null,
    physical: record.survey?.physical ?? null,
    mood: record.survey?.mood ?? null,
    illness: record.survey?.illness ?? null,
    notes: record.survey?.notes ?? null,
    weight: record.physiological_biometrics?.weight ?? null,
    sleep: record.physiological_biometrics?.sleep ?? null,
    resting_heart_rate: record.physiological_biometrics?.resting_heart_rate ?? null,
    heart_rate_variabillity:
      record.physiological_biometrics?.heart_rate_variabillity ?? null,
    height: record.static_biometrics?.height ?? null,
    resting_energy: record.workout_biometrics?.resting_energy ?? null,
    active_energy: record.workout_biometrics?.active_energy ?? null,
    vo2_max: record.workout_biometrics?.vo2_max ?? null,
    steps: record.workout_biometrics?.steps ?? null,
    running_power: record.workout_biometrics?.running_power ?? null,
  };
}

const TABLE_SCHEMAS = {
  batch_info: {
    fields: ['batch_id', 'timestamp', 'date', 'datetime'],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '100px' },
      { key: 'datetime', headerText: 'Timestamp', width: '180px' },
    ],
  },
  survey: {
    fields: ['batch_id', 'date', 'energy', 'diet', 'soreness', 'sleep_quality', 'physical', 'mood', 'illness', 'notes'],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '90px' },
      { key: 'date', headerText: 'Date', width: '120px' },
      { key: 'energy', headerText: 'Energy', width: '100px' },
      { key: 'diet', headerText: 'Diet', width: '100px' },
      { key: 'soreness', headerText: 'Soreness', width: '110px' },
      { key: 'sleep_quality', headerText: 'Sleep Quality', width: '130px' },
      { key: 'physical', headerText: 'Physical', width: '110px' },
      { key: 'mood', headerText: 'Mood', width: '100px' },
      { key: 'illness', headerText: 'Illness', width: '110px' },
      { key: 'notes', headerText: 'Notes', width: '220px' },
    ],
  },
  physiological_biometrics: {
    fields: ['batch_id', 'date', 'weight', 'sleep', 'resting_heart_rate', 'heart_rate_variabillity'],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '90px' },
      { key: 'date', headerText: 'Date', width: '120px' },
      { key: 'weight', headerText: 'Weight (lbs)', width: '110px' },
      { key: 'sleep', headerText: 'Sleep (min)', width: '110px' },
      { key: 'resting_heart_rate', headerText: 'Resting HR', width: '110px' },
      { key: 'heart_rate_variabillity', headerText: 'HRV', width: '100px' },
    ],
  },
  static_biometrics: {
    fields: ['batch_id', 'date', 'height'],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '90px' },
      { key: 'date', headerText: 'Date', width: '120px' },
      { key: 'height', headerText: 'Height (ft)', width: '110px' },
    ],
  },
  workout_biometrics: {
    fields: [
      'batch_id',
      'date',
      'steps',
      'active_energy',
      'resting_energy',
      'vo2_max',
      'running_power',
    ],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '90px' },
      { key: 'date', headerText: 'Date', width: '120px' },
      { key: 'steps', headerText: 'Steps', width: '100px' },
      { key: 'active_energy', headerText: 'Active Energy', width: '130px' },
      { key: 'resting_energy', headerText: 'Resting Energy', width: '130px' },
      { key: 'vo2_max', headerText: 'VO2 Max', width: '110px' },
      { key: 'running_power', headerText: 'Running Power', width: '130px' },
    ],
  },
  combined: {
    fields: [
      'batch_id',
      'date',
      'steps',
      'energy',
      'soreness',
      'weight',
      'height',
      'vo2_max',
      'active_energy',
    ],
    columns: [
      { key: 'batch_id', headerText: 'Batch ID', width: '90px' },
      { key: 'date', headerText: 'Date', width: '120px' },
      { key: 'steps', headerText: 'Steps', width: '100px' },
      { key: 'energy', headerText: 'Energy', width: '100px' },
      { key: 'soreness', headerText: 'Soreness', width: '110px' },
      { key: 'weight', headerText: 'Weight', width: '100px' },
      { key: 'height', headerText: 'Height', width: '100px' },
      { key: 'vo2_max', headerText: 'VO2 Max', width: '110px' },
      { key: 'active_energy', headerText: 'Active Energy', width: '130px' },
    ],
  },
};

function uniqueValues(records, field) {
  return [...new Set(records.map((record) => flattenRecord(record)[field]).filter(Boolean))].sort();
}

function applyFilters(records, filters, tableId) {
  const schema = TABLE_SCHEMAS[tableId];
  const flatRecords = records.map(flattenRecord);

  return flatRecords.filter((row) => {
    const timestamp = new Date(row.timestamp);

    if (filters.dateFrom && timestamp < new Date(`${filters.dateFrom}T00:00:00`)) {
      return false;
    }

    if (filters.dateTo && timestamp > new Date(`${filters.dateTo}T23:59:59`)) {
      return false;
    }

    if (filters.hasSteps === 'with' && (row.steps === null || row.steps === undefined)) {
      return false;
    }

    if (filters.hasSteps === 'without' && row.steps !== null && row.steps !== undefined) {
      return false;
    }

    if (filters.energy !== 'any' && row.energy !== filters.energy) {
      return false;
    }

    if (filters.soreness !== 'any' && row.soreness !== filters.soreness) {
      return false;
    }

    if (!filters.includeNulls) {
      const hasNull = schema.fields.some((field) => row[field] === null || row[field] === undefined);
      if (hasNull) return false;
    }

    if (filters.search.trim()) {
      const haystack = schema.fields
        .map((field) => String(row[field] ?? ''))
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(filters.search.trim().toLowerCase())) {
        return false;
      }
    }

    if (filters.selectedFields.length > 0) {
      const visibleValues = filters.selectedFields.map((field) => row[field]);
      if (visibleValues.every((value) => value === null || value === undefined || value === '')) {
        return false;
      }
    }

    return true;
  });
}

function formatRow(row) {
  return {
    ...row,
    steps: formatNumber(row.steps),
    weight: formatNumber(row.weight),
    sleep: formatNumber(row.sleep),
    resting_heart_rate: formatNumber(row.resting_heart_rate),
    heart_rate_variabillity: formatNumber(row.heart_rate_variabillity),
    height: row.height == null ? '—' : row.height.toFixed(2),
    resting_energy: formatNumber(row.resting_energy),
    active_energy: formatNumber(row.active_energy),
    vo2_max: row.vo2_max == null ? '—' : String(row.vo2_max),
    running_power: formatNumber(row.running_power),
    notes: row.notes ?? '—',
  };
}

function renderFilterPanel(records, tableId, filters) {
  const energyOptions = uniqueValues(records, 'energy');
  const sorenessOptions = uniqueValues(records, 'soreness');
  const schema = TABLE_SCHEMAS[tableId];

  return `
    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <h2 class="mb-4 text-xl font-semibold">Filters</h2>
      <form id="tables-filter-form" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <label class="form-control">
          <div class="label"><span class="label-text">Search</span></div>
          <input type="text" name="search" class="input input-bordered" placeholder="Search visible columns" value="${filters.search}" />
        </label>

        <label class="form-control">
          <div class="label"><span class="label-text">Date from</span></div>
          <input type="date" name="dateFrom" class="input input-bordered" value="${filters.dateFrom}" />
        </label>

        <label class="form-control">
          <div class="label"><span class="label-text">Date to</span></div>
          <input type="date" name="dateTo" class="input input-bordered" value="${filters.dateTo}" />
        </label>

        <fieldset>
          <legend class="label-text mb-2 font-medium">Steps</legend>
          <div class="flex flex-wrap gap-3">
            ${[
              ['any', 'Any'],
              ['with', 'With steps'],
              ['without', 'Without steps'],
            ]
              .map(
                ([value, label]) => `
              <label class="label cursor-pointer gap-2">
                <input type="radio" name="hasSteps" class="radio radio-primary" value="${value}" ${filters.hasSteps === value ? 'checked' : ''} />
                <span class="label-text">${label}</span>
              </label>
            `,
              )
              .join('')}
          </div>
        </fieldset>

        <label class="form-control">
          <div class="label"><span class="label-text">Energy</span></div>
          <select name="energy" class="select select-bordered">
            <option value="any">Any</option>
            ${energyOptions
              .map(
                (option) => `
              <option value="${option}" ${filters.energy === option ? 'selected' : ''}>${option}</option>
            `,
              )
              .join('')}
          </select>
        </label>

        <label class="form-control">
          <div class="label"><span class="label-text">Soreness</span></div>
          <select name="soreness" class="select select-bordered">
            <option value="any">Any</option>
            ${sorenessOptions
              .map(
                (option) => `
              <option value="${option}" ${filters.soreness === option ? 'selected' : ''}>${option}</option>
            `,
              )
              .join('')}
          </select>
        </label>

        <fieldset class="md:col-span-2 xl:col-span-3">
          <legend class="label-text mb-2 font-medium">Highlight rows with any selected field populated</legend>
          <div class="flex flex-wrap gap-3">
            ${schema.fields
              .filter((field) => !['batch_id', 'timestamp', 'date', 'datetime'].includes(field))
              .map(
                (field) => `
              <label class="label cursor-pointer gap-2">
                <input type="checkbox" name="selectedFields" class="checkbox checkbox-primary" value="${field}" ${filters.selectedFields.includes(field) ? 'checked' : ''} />
                <span class="label-text">${labelize(field)}</span>
              </label>
            `,
              )
              .join('')}
          </div>
        </fieldset>

        <label class="label cursor-pointer justify-start gap-3 md:col-span-2 xl:col-span-3">
          <input type="checkbox" name="includeNulls" class="checkbox checkbox-primary" ${filters.includeNulls ? 'checked' : ''} />
          <span class="label-text">Include rows with null values</span>
        </label>

        <div class="flex flex-wrap gap-2 md:col-span-2 xl:col-span-3">
          <button type="submit" class="btn btn-primary">Apply filters</button>
          <button type="button" id="tables-reset-filters" class="btn btn-ghost">Reset</button>
        </div>
      </form>
    </section>
  `;
}

export function renderTablesPage(records, tableId = currentTableId, filters = currentFilters) {
  currentTableId = tableId;
  currentFilters = { ...filters };

  if (!records.length) {
    return `
      ${renderPageHeader({
        eyebrow: 'Data',
        title: 'Tables',
        lead: 'Browse and filter daily metric tables with ApexGrid.',
      })}
      ${renderStateCard({
        title: 'No table data yet',
        message: 'Daily metric records will populate these tables after the first sync.',
        variant: 'info',
      })}
    `;
  }

  const filteredCount = applyFilters(records, currentFilters, currentTableId).length;

  return `
    ${renderPageHeader({
      eyebrow: 'Data',
      title: 'Tables',
      lead: 'Select a table, apply filters, and explore daily metric records in ApexGrid.',
    })}

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <label class="form-control w-full max-w-md">
        <div class="label"><span class="label-text font-medium">Table</span></div>
        <select id="tables-selector" class="select select-bordered w-full">
          ${TABLE_OPTIONS.map(
            (option) => `
            <option value="${option.id}" ${option.id === currentTableId ? 'selected' : ''}>${option.label}</option>
          `,
          ).join('')}
        </select>
      </label>
      <p class="mt-3 text-sm text-base-content/70">${filteredCount} row(s) after filters</p>
    </section>

    ${renderFilterPanel(records, currentTableId, currentFilters)}

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <h2 class="mb-4 text-xl font-semibold">${TABLE_OPTIONS.find((option) => option.id === currentTableId)?.label ?? 'Table'}</h2>
      <div id="tables-grid" class="w-full"></div>
    </section>
  `;
}

export function mountTablesGrid(records, tableId = currentTableId, filters = currentFilters) {
  const container = document.querySelector('#tables-grid');
  if (!container) return;

  const schema = TABLE_SCHEMAS[tableId];
  const rows = applyFilters(records, filters, tableId).map(formatRow);

  mountGrid(container, {
    height: '480px',
    columns: schema.columns,
    data: rows,
  });
}

export function bindTablesPage(records, rerender) {
  const selector = document.querySelector('#tables-selector');
  if (selector) {
    selector.addEventListener('change', () => {
      currentTableId = selector.value;
      currentFilters = { ...DEFAULT_FILTERS, selectedFields: [] };
      rerender();
    });
  }

  const form = document.querySelector('#tables-filter-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      currentFilters = {
        search: formData.get('search')?.toString() ?? '',
        dateFrom: formData.get('dateFrom')?.toString() ?? '',
        dateTo: formData.get('dateTo')?.toString() ?? '',
        hasSteps: formData.get('hasSteps')?.toString() ?? 'any',
        energy: formData.get('energy')?.toString() ?? 'any',
        soreness: formData.get('soreness')?.toString() ?? 'any',
        includeNulls: formData.get('includeNulls') === 'on',
        selectedFields: formData.getAll('selectedFields').map(String),
      };
      rerender();
    });
  }

  const resetButton = document.querySelector('#tables-reset-filters');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      currentFilters = { ...DEFAULT_FILTERS };
      rerender();
    });
  }

  mountTablesGrid(records, currentTableId, currentFilters);
}

export function renderTablesLoading() {
  return `
    ${renderPageHeader({
      eyebrow: 'Data',
      title: 'Tables',
      lead: 'Loading table data.',
    })}
    ${renderLoading('Loading tables')}
  `;
}

export function renderTablesError(error) {
  return `
    ${renderPageHeader({
      eyebrow: 'Data',
      title: 'Tables',
      lead: 'We could not load table data.',
    })}
    ${renderStateCard({
      title: 'Unable to load tables',
      message: error.message,
      variant: 'error',
    })}
  `;
}

export function getTablesState() {
  return { tableId: currentTableId, filters: currentFilters };
}
