export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'detail', label: 'Detailed View' },
  { id: 'tables', label: 'Tables' },
];

export function renderShell(pageId, contentHtml) {
  return `
    <div class="drawer min-h-screen">
      <input id="app-drawer" type="checkbox" class="drawer-toggle" />

      <div class="drawer-content flex min-h-screen flex-col bg-base-200">
        <div class="navbar bg-base-100 px-4 shadow-sm">
          <div class="navbar-start">
            <label for="app-drawer" aria-label="open navigation" class="btn btn-ghost btn-square drawer-button">
              <span class="sr-only">Open navigation</span>
              <span class="flex h-5 w-5 flex-col justify-center gap-1">
                <span class="block h-0.5 w-5 bg-current"></span>
                <span class="block h-0.5 w-5 bg-current"></span>
                <span class="block h-0.5 w-5 bg-current"></span>
              </span>
            </label>
          </div>
          <div class="navbar-center">
            <a href="#/home" class="btn btn-ghost text-lg font-semibold">Runappi</a>
          </div>
          <div class="navbar-end"></div>
        </div>

        <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
          ${contentHtml}
        </main>
      </div>

      <div class="drawer-side">
        <label for="app-drawer" aria-label="close navigation" class="drawer-overlay"></label>
        <aside class="min-h-full w-72 bg-base-100 p-4 text-base-content">
          <div class="mb-4 flex items-center justify-between px-2">
            <a href="#/home" class="text-xl font-bold">Runappi</a>
            <label for="app-drawer" aria-label="close navigation" class="btn btn-ghost btn-sm">Close</label>
          </div>
          <ul class="menu w-full">
            ${navItems
              .map(
                (item) => `
              <li>
                <a href="#/${item.id}" class="${item.id === pageId ? 'menu-active' : ''}" data-nav-link>
                  ${item.label}
                </a>
              </li>
            `,
              )
              .join('')}
          </ul>
        </aside>
      </div>
    </div>
  `;
}

export function bindNavClose() {
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.addEventListener('click', () => {
      const drawer = document.querySelector('#app-drawer');
      if (drawer) drawer.checked = false;
    });
  });
}

export function renderStateCard({ title, message, actionLabel, actionHref, variant = 'info' }) {
  const alertClass = variant === 'error' ? 'alert-error' : 'alert-info';

  return `
    <section class="rounded-box bg-base-100 p-8 shadow-sm">
      <div class="alert ${alertClass}">
        <div>
          <h2 class="font-semibold">${title}</h2>
          <p class="text-sm">${message}</p>
        </div>
      </div>
      ${
        actionLabel
          ? `<a href="${actionHref ?? '#/home'}" class="btn btn-primary mt-4">${actionLabel}</a>`
          : ''
      }
    </section>
  `;
}

export function renderLoading(title = 'Loading data') {
  return `
    <section class="rounded-box bg-base-100 p-8 shadow-sm">
      <div class="flex flex-col items-center gap-4 py-8">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="text-base-content/70">${title}</p>
      </div>
    </section>
  `;
}

export function renderPageHeader({ eyebrow, title, lead }) {
  return `
    <section class="rounded-box bg-base-100 p-6 shadow-sm md:p-8">
      <p class="mb-3 text-sm font-medium uppercase text-base-content/60">${eyebrow}</p>
      <h1 class="mb-4 text-4xl font-bold md:text-5xl">${title}</h1>
      <p class="max-w-2xl text-base leading-7 text-base-content/70">${lead}</p>
    </section>
  `;
}
