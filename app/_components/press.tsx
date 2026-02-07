"use client";

import { useEffect, useState } from "react";
import { edition } from "../edition";

const localDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: edition.timeZone,
});
const editionDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeZone: edition.timeZone,
});
const minuteMs = 60_000;

function formatDateline(date: string | number) {
  const value = new Date(date);
  return { isoDate: localDate.format(value), label: editionDate.format(value) };
}

export function Dateline({ printedAt }: { printedAt: string }) {
  const [date, setDate] = useState(() => formatDateline(printedAt));

  useEffect(() => {
    let timeout = 0;

    function update() {
      window.clearTimeout(timeout);
      const now = new Date();
      const nextDate = formatDateline(now.getTime());
      setDate((current) => (current.isoDate === nextDate.isoDate ? current : nextDate));
      // Check on minute boundaries so midnight follows the chosen time zone, including DST.
      timeout = window.setTimeout(update, minuteMs - (now.getTime() % minuteMs));
    }

    function updateWhenVisible() {
      if (document.visibilityState === "visible") update();
    }

    update();
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", updateWhenVisible);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", updateWhenVisible);
    };
  }, []);

  return <time dateTime={date.isoDate}>{date.label}</time>;
}

export function ScrollReveals() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add(entry.target.hasAttribute("data-pencil") ? "pencil-drawn" : "ink-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 },
    );

    document
      .querySelectorAll("[data-ink], [data-pencil]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return null;
}

const ticker = [
  edition.role,
  edition.availability,
  edition.location,
  "Models that see through floods, fakes and language barriers",
];

export function RunningPress() {
  const [paused, setPaused] = useState(false);
  // Keep the ticker readable until the pause control and motion preference are ready.
  const [motionEnabled, setMotionEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionEnabled(!media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div className="press">
      <div className="press-head folio max-shell">
        <span>
          <span aria-hidden="true">✦</span> The Running Press
        </span>
        {motionEnabled && (
          <button
            type="button"
            aria-controls="running-type"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? "Resume ticker" : "Pause ticker"}
          </button>
        )}
      </div>
      <div className="press-window" id="running-type">
        <p className="sr-only">{ticker.join(". ")}.</p>
        <div className="press-track" data-motion={motionEnabled} data-paused={paused} aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="press-copy" key={copy}>
              {ticker.map((item) => (
                <span key={item}>
                  {item}
                  <b>✦</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
