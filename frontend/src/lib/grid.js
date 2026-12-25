import { setup } from 'apex-grid';
import 'igniteui-webcomponents/themes/light/bootstrap.css';
import 'apex-grid/define';

let initialized = false;

export function initApexGrid() {
  if (initialized) return;
  setup({ theme: 'bootstrap' });
  initialized = true;
}

export function mountGrid(container, { columns, data, height = '420px' }) {
  initApexGrid();
  container.innerHTML = '';
  container.style.height = height;

  const grid = document.createElement('apex-grid');
  grid.style.height = '100%';
  grid.style.width = '100%';
  grid.columns = columns.map((column) => ({
    key: column.key ?? column.field,
    headerText: column.headerText ?? column.header,
    width: column.width,
  }));
  grid.data = data;
  container.appendChild(grid);

  return grid;
}
