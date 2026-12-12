"use client";

import * as React from "react";

let currentNow: Date = new Date();
const listeners = new Set<() => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;
let boundWindowEvents = false;

function emitNow() {
  currentNow = new Date();
  for (const listener of listeners) {
    listener();
  }
}

function handleVisibilityOrFocus() {
  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    return;
  }
  emitNow();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (listeners.size === 1 && typeof window !== "undefined") {
    currentNow = new Date();
    intervalId = setInterval(emitNow, 15_000);
    if (!boundWindowEvents) {
      document.addEventListener("visibilitychange", handleVisibilityOrFocus);
      window.addEventListener("focus", handleVisibilityOrFocus);
      boundWindowEvents = true;
    }
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      if (boundWindowEvents && typeof window !== "undefined") {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityOrFocus
        );
        window.removeEventListener("focus", handleVisibilityOrFocus);
        boundWindowEvents = false;
      }
    }
  };
}

function getSnapshot(): Date {
  return currentNow;
}

function getServerSnapshot(): Date | null {
  return null;
}

export function useRealtimeNow(): Date | null {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
