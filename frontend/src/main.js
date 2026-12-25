import './style.css';

import { bindNavClose, renderShell } from './components/shell.js';
import {
  bindDetailPage,
  renderDetailError,
  renderDetailLoading,
  renderDetailPage,
} from './pages/detail.js';
import { renderHomeError, renderHomeLoading, renderHomePage } from './pages/home.js';
import {
  cleanupMetricsPage,
  mountMetricsCharts,
  renderMetricsError,
  renderMetricsLoading,
  renderMetricsPage,
} from './pages/metrics.js';
import {
  bindTablesPage,
  getTablesState,
  renderTablesError,
  renderTablesLoading,
  renderTablesPage,
} from './pages/tables.js';
import { loadMetrics } from './state/metrics.js';

const app = document.querySelector('#app');
const validPages = new Set(['home', 'metrics', 'detail', 'tables']);

let selectedBatchId = null;
let tablesState = getTablesState();

function getCurrentPageId() {
  const hash = window.location.hash.replace('#/', '');
  return validPages.has(hash) ? hash : 'home';
}

function renderLoading(pageId) {
  const content = {
    home: renderHomeLoading,
    metrics: renderMetricsLoading,
    detail: renderDetailLoading,
    tables: renderTablesLoading,
  }[pageId]();

  app.innerHTML = renderShell(pageId, content);
  bindNavClose();
}

async function renderPage(pageId) {
  cleanupMetricsPage();
  renderLoading(pageId);

  try {
    const records = await loadMetrics();
    renderPageContent(pageId, records);
  } catch (error) {
    renderPageError(pageId, error);
  }
}

function renderPageContent(pageId, records) {
  let content = '';

  switch (pageId) {
    case 'home':
      content = renderHomePage(records);
      break;
    case 'metrics':
      content = renderMetricsPage(records);
      break;
    case 'detail':
      content = renderDetailPage(records, selectedBatchId);
      break;
    case 'tables':
      content = renderTablesPage(records, tablesState.tableId, tablesState.filters);
      break;
    default:
      content = renderHomePage(records);
  }

  app.innerHTML = renderShell(pageId, content);
  bindNavClose();

  if (pageId === 'metrics') {
    mountMetricsCharts(records);
  }

  if (pageId === 'detail') {
    bindDetailPage((batchId) => {
      selectedBatchId = batchId;
      renderPageContent('detail', records);
    });
  }

  if (pageId === 'tables') {
    bindTablesPage(records, () => {
      tablesState = getTablesState();
      renderPageContent('tables', records);
    });
  }
}

function renderPageError(pageId, error) {
  const content = {
    home: () => renderHomeError(error),
    metrics: () => renderMetricsError(error),
    detail: () => renderDetailError(error),
    tables: () => renderTablesError(error),
  }[pageId]();

  app.innerHTML = renderShell(pageId, content);
  bindNavClose();
}

window.addEventListener('hashchange', () => {
  renderPage(getCurrentPageId());
});

if (!window.location.hash) {
  window.location.hash = '#/home';
}

renderPage(getCurrentPageId());
