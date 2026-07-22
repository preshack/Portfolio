"use client";

import { useEffect, useState } from "react";
import { edition } from "../edition";
import { visitCounter } from "../visits";

const minuteMs = 60_000;
const displayDate = new Intl.DateTimeFormat("en-US", {
  month: "2-digit",
  day: "2-digit",
  year: "numeric",
  timeZone: edition.timeZone,
});
const isoDate = new Intl.DateTimeFormat("en-CA", { timeZone: edition.timeZone });

function formatVisits(value: number) {
  return String(value).padStart(6, "0");
}

export function PortraitSign({ printedAt }: { printedAt: string }) {
  const [today, setToday] = useState(() => new Date(printedAt));
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    let timeout = 0;

    function tick() {
      window.clearTimeout(timeout);
      const now = new Date();
      setToday(now);
      // Check on minute boundaries so midnight follows the edition time zone.
      timeout = window.setTimeout(tick, minuteMs - (now.getTime() % minuteMs));
    }

    tick();
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    function readCached() {
      try {
        const cached = Number(sessionStorage.getItem(visitCounter.storage.total));
        if (Number.isFinite(cached) && cached > 0) setVisits(cached);
      } catch {
        // Storage can be unavailable in private browsing.
      }
    }

    function onVisits(event: Event) {
      const value = (event as CustomEvent<number>).detail;
      if (Number.isFinite(value)) setVisits(value);
    }

    readCached();
    window.addEventListener(visitCounter.eventName, onVisits);
    return () => window.removeEventListener(visitCounter.eventName, onVisits);
  }, []);

  return (
    <div
      className="portrait-sign"
      role="group"
      aria-label="Live visitor number and date"
    >
      <p className="portrait-sign-meta">
        <span>No. {edition.issue}</span>
        <span>Vol. {edition.volume}</span>
        <span>Ref. 023</span>
      </p>
      <p className="portrait-sign-name">{edition.name}</p>
      <p className="portrait-sign-line portrait-sign-visitor">
        <span className="portrait-sign-label">Visitor No.</span>
        <strong>{visits === null ? "— — —" : formatVisits(visits)}</strong>
      </p>
      <p className="portrait-sign-line portrait-sign-date">
        <span className="portrait-sign-field">
          <span className="portrait-sign-label">Date</span>
          <strong>
            <time dateTime={isoDate.format(today)}>
              {displayDate.format(today).replace(/\//g, ".")}
            </time>
          </strong>
        </span>
        <span className="portrait-sign-field">
          <span className="portrait-sign-label">Edition</span>
          <strong>{edition.issue}</strong>
        </span>
      </p>
      <p className="portrait-sign-foot">UW—Green Bay</p>
    </div>
  );
}
