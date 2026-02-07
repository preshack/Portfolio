"use client";

import type { ComponentProps, MouseEvent } from "react";

type SectionLinkProps = Omit<ComponentProps<"a">, "href" | "onClick"> & {
  section: string;
};

export function SectionLink({ section, ...props }: SectionLinkProps) {
  function followSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const destination = document.getElementById(section);
    if (!destination) return;

    // Keep the anchor as a fallback, then scroll and move focus without adding a fragment.
    event.preventDefault();
    const { hash, pathname, search } = window.location;
    if (hash) window.history.replaceState(window.history.state, "", pathname + search);

    destination.focus({ preventScroll: true });
    destination.scrollIntoView();
  }

  return <a {...props} href={`#${section}`} onClick={followSection} />;
}
