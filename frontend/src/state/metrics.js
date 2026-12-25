import { fetchDailyMetrics } from '../api.js';

let cache = null;
let cachePromise = null;

export function getCachedMetrics() {
  return cache;
}

export async function loadMetrics({ force = false } = {}) {
  if (!force && cache) {
    return cache;
  }

  if (!force && cachePromise) {
    return cachePromise;
  }

  cachePromise = fetchDailyMetrics()
    .then((data) => {
      cache = data;
      return data;
    })
    .finally(() => {
      cachePromise = null;
    });

  return cachePromise;
}

export function invalidateMetrics() {
  cache = null;
  cachePromise = null;
}
