"use client";

import { useEffect } from "react";
import { counterValue, visitCounter } from "../visits";

// One hit per full page load. This also stops React's development
// double-effect from counting the same visit twice.
let started = false;

export function VisitCounter() {
  useEffect(() => {
    if (started) return;
    started = true;

    const controller = new AbortController();
    const deadline = window.setTimeout(() => controller.abort(), 8000);

    async function countVisit() {
      try {
        const response = await fetch(
          `${visitCounter.endpoint}/hit/${visitCounter.namespace}/${visitCounter.key}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) throw new Error(String(response.status));
        const value = counterValue(await response.json());
        if (!Number.isFinite(value)) throw new Error("Unexpected counter response");

        try {
          sessionStorage.setItem(visitCounter.storage.total, String(value));
        } catch {
          // Storage can be unavailable in private browsing.
        }
        window.dispatchEvent(
          new CustomEvent<number>(visitCounter.eventName, { detail: value }),
        );
      } catch {
        // Show the last count from this browser if the counter is unreachable.
        try {
          const cached = Number(sessionStorage.getItem(visitCounter.storage.total));
          if (Number.isFinite(cached) && cached > 0) {
            window.dispatchEvent(
              new CustomEvent<number>(visitCounter.eventName, { detail: cached }),
            );
          }
        } catch {
          // Storage can be unavailable in private browsing.
        }
      } finally {
        window.clearTimeout(deadline);
      }
    }

    void countVisit();
  }, []);

  return null;
}
