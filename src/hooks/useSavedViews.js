import { useRef, useState } from 'react';
import { readLocalPreference, writeLocalPreference } from '../utils/localPreferences.js';

function normalizeSearch(search = '') {
  const params = new URLSearchParams(search);
  params.sort();
  const normalized = params.toString();
  return normalized ? `?${normalized}` : '';
}

function readSavedViews(storageKey) {
  try {
    const raw = readLocalPreference(storageKey);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((view) => view && view.id && view.name && view.pathname)
      .map((view) => ({
        ...view,
        search: normalizeSearch(view.search),
      }));
  } catch {
    return [];
  }
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useSavedViews(storageKey) {
  const [views, setViews] = useState(() => readSavedViews(storageKey));
  const latestViews = useRef(views);

  function updateViews(nextViews) {
    latestViews.current = nextViews;
    setViews(nextViews);
    return writeLocalPreference(storageKey, nextViews.length ? JSON.stringify(nextViews) : null);
  }

  function saveView(view) {
    const normalizedSearch = normalizeSearch(view.search);

    const otherViews = latestViews.current.filter(
      (entry) => !(entry.pathname === view.pathname && entry.search === normalizedSearch)
    );
    const nextView = {
      id: createId(),
      name: view.name.trim(),
      pathname: view.pathname,
      search: normalizedSearch,
      createdAt: new Date().toISOString(),
    };
    return updateViews([nextView, ...otherViews].slice(0, 12));
  }

  function removeView(id) {
    return updateViews(latestViews.current.filter((entry) => entry.id !== id));
  }

  return {
    views,
    saveView,
    removeView,
  };
}
