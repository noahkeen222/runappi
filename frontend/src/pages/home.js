import {
  formatDate,
  formatDateTime,
  formatNumber,
  labelize,
  latestRecord,
  sortByTimestampDesc,
} from '../lib/format.js';
import { renderLoading, renderPageHeader, renderStateCard } from '../components/shell.js';

const SURVEY_FIELDS = [
  'energy',
  'diet',
  'soreness',
  'sleep_quality',
  'physical',
  'mood',
  'illness',
  'notes',
];

export function renderHomePage(records) {
  const latest = latestRecord(records);

  if (!latest) {
    return `
      ${renderPageHeader({
        eyebrow: 'Runappi',
        title: 'Home',
        lead: 'Your latest steps and survey check-in will appear here once data is synced.',
      })}
      ${renderStateCard({
        title: 'No daily metrics yet',
        message: 'Post a daily snapshot from your iPhone shortcut to see steps and survey results.',
        variant: 'info',
      })}
    `;
  }

  const steps = latest.workout_biometrics?.steps;
  const survey = latest.survey ?? {};

  return `
    ${renderPageHeader({
      eyebrow: 'Runappi',
      title: 'Home',
      lead: 'Quick snapshot of your most recent movement and how you reported feeling.',
    })}

    <section class="grid gap-4 md:grid-cols-2">
      <article class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="text-sm font-medium uppercase text-base-content/60">Latest Steps</p>
          <h2 class="text-4xl font-bold">${formatNumber(steps)}</h2>
          <p class="text-sm text-base-content/70">Recorded ${formatDateTime(latest.timestamp)}</p>
        </div>
      </article>

      <article class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="text-sm font-medium uppercase text-base-content/60">Latest Check-in</p>
          <h2 class="text-2xl font-semibold">${formatDate(latest.timestamp)}</h2>
          <p class="text-sm text-base-content/70">Most recent daily survey responses</p>
        </div>
      </article>
    </section>

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <h2 class="mb-4 text-xl font-semibold">Recent Survey</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        ${SURVEY_FIELDS.filter((field) => field !== 'notes')
          .map((field) => {
            const value = survey[field];
            return `
              <div class="rounded-box bg-base-200 p-4">
                <p class="text-xs font-medium uppercase text-base-content/60">${labelize(field)}</p>
                <p class="mt-1 text-lg font-semibold">${value ?? '—'}</p>
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        survey.notes
          ? `
        <div class="mt-4 rounded-box bg-base-200 p-4">
          <p class="text-xs font-medium uppercase text-base-content/60">Notes</p>
          <p class="mt-1 leading-6">${survey.notes}</p>
        </div>
      `
          : ''
      }
    </section>

    <section class="rounded-box bg-base-100 p-6 shadow-sm">
      <h2 class="mb-4 text-xl font-semibold">Previous Check-ins</h2>
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Steps</th>
              <th>Energy</th>
              <th>Soreness</th>
              <th>Mood</th>
            </tr>
          </thead>
          <tbody>
            ${sortByTimestampDesc(records)
              .slice(0, 5)
              .map(
                (record) => `
              <tr>
                <td>${formatDate(record.timestamp)}</td>
                <td>${formatNumber(record.workout_biometrics?.steps)}</td>
                <td>${record.survey?.energy ?? '—'}</td>
                <td>${record.survey?.soreness ?? '—'}</td>
                <td>${record.survey?.mood ?? '—'}</td>
              </tr>
            `,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderHomeLoading() {
  return `
    ${renderPageHeader({
      eyebrow: 'Runappi',
      title: 'Home',
      lead: 'Loading your latest steps and survey check-in.',
    })}
    ${renderLoading('Loading daily metrics')}
  `;
}

export function renderHomeError(error) {
  return `
    ${renderPageHeader({
      eyebrow: 'Runappi',
      title: 'Home',
      lead: 'We could not load your latest metrics.',
    })}
    ${renderStateCard({
      title: 'Unable to load data',
      message: error.message,
      variant: 'error',
    })}
  `;
}
