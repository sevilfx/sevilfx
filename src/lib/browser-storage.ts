"use client";

import { useSyncExternalStore } from "react";

export const consentKey = "sevilfx-cookie-choice";
const updateEvent = "sevilfx-storage-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(updateEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(updateEvent, onChange);
  };
}

export function useStoredValue(key: string | null) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return key ? localStorage.getItem(key) : null;
      } catch {
        return null;
      }
    },
    () => null,
  );
}

export function saveValue(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    window.dispatchEvent(new Event(updateEvent));
    return true;
  } catch {
    return false;
  }
}
