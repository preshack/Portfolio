"use client";

import { useEffect, useRef, type ReactNode } from "react";

type LoupeInput = "mouse" | "touch";
const tapSlop = 8;

export function PhotoLoupe({ children, src }: { children: ReactNode; src: string }) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!frame.current) return;
    const element = frame.current;

    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const listeners = new AbortController();
    const { signal } = listeners;
    let point: { x: number; y: number; input: LoupeInput } | undefined;
    let gesture: { id: number; x: number; y: number; dragged: boolean } | undefined;
    let animationFrame = 0;

    function hide() {
      point = undefined;
      gesture = undefined;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      element.removeAttribute("data-loupe-active");
    }

    function position() {
      animationFrame = 0;
      if (!point) return;

      const { left, top, width, height } = element.getBoundingClientRect();
      const offsetX = point.x - left;
      const offsetY = point.y - top;
      const isTouch = point.input === "touch";
      if (!isTouch && (offsetX < 0 || offsetY < 0 || offsetX >= width || offsetY >= height)) {
        hide();
        return;
      }

      const x = Math.max(0, Math.min(offsetX, width));
      const y = Math.max(0, Math.min(offsetY, height));
      element.style.setProperty("--loupe-x", `${x}px`);
      element.style.setProperty("--loupe-y", `${y}px`);
      element.style.setProperty("--loupe-width", `${width}px`);
      element.style.setProperty("--loupe-height", `${height}px`);
      if (isTouch) {
        // Leave room for the brass handle and place the magnifier clear of the finger.
        const viewportWidth = document.documentElement.clientWidth;
        const lensX = Math.min(Math.max(left + x, 46), viewportWidth - 88);
        const lensY = y + (top + y < 110 ? 64 : -64);
        element.style.setProperty("--loupe-touch-x", `${lensX - left}px`);
        element.style.setProperty("--loupe-touch-y", `${lensY}px`);
      }
      element.dataset.loupeActive = point.input;
    }

    function schedule() {
      // Coalesce pointer events into one layout read per browser frame.
      if (point && !animationFrame) animationFrame = window.requestAnimationFrame(position);
    }

    function follow(event: PointerEvent, input: LoupeInput) {
      point = { x: event.clientX, y: event.clientY, input };
      schedule();
    }

    function trackMouse(event: PointerEvent) {
      if (event.pointerType === "mouse" && pointer.matches) follow(event, "mouse");
    }

    function startTouch(event: PointerEvent) {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
      if (point?.input === "touch") element.setPointerCapture(event.pointerId);
    }

    function moveTouch(event: PointerEvent) {
      if (!gesture || gesture.id !== event.pointerId) return;
      gesture.dragged ||= Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > tapSlop;
      if (gesture.dragged && point?.input === "touch") follow(event, "touch");
    }

    function endTouch(event: PointerEvent) {
      if (!gesture || gesture.id !== event.pointerId) return;
      moveTouch(event);
      const tapped = !gesture.dragged;
      gesture = undefined;
      if (tapped) {
        if (point?.input === "touch") hide();
        else follow(event, "touch");
      }
    }

    function viewportChanged() {
      if (point?.input === "touch") hide();
      else schedule();
    }

    element.addEventListener("pointerenter", trackMouse, { signal });
    element.addEventListener("pointermove", trackMouse, { signal });
    element.addEventListener("pointermove", moveTouch, { signal });
    element.addEventListener("pointerdown", startTouch, { signal });
    element.addEventListener("pointerup", endTouch, { signal });
    element.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse" && point?.input === "mouse") hide();
    }, { signal });
    element.addEventListener("pointercancel", (event) => {
      if (event.pointerId === gesture?.id) hide();
    }, { signal });
    window.addEventListener("pointerdown", (event) => {
      if (point?.input === "touch" && !element.contains(event.target as Node)) hide();
    }, { signal, capture: true });
    window.addEventListener("scroll", viewportChanged, { signal, passive: true });
    window.addEventListener("resize", viewportChanged, { signal });
    window.addEventListener("blur", hide, { signal });
    pointer.addEventListener("change", () => {
      if (point?.input === "mouse") hide();
    }, { signal });

    return () => {
      hide();
      listeners.abort();
    };
  }, []);

  return (
    <div className="loupe-frame" ref={frame}>
      {children}
      <div className="loupe" aria-hidden="true">
        <div className="loupe-window">
          <div className="loupe-print" style={{ backgroundImage: `url("${src}")` }} />
        </div>
      </div>
    </div>
  );
}
