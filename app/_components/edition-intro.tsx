import Image from "next/image";
import { edition, familyName, featuredProject, frontPageDispatch, givenName } from "../edition";
import { Dateline } from "./press";

// This runs before React hydrates so the intro can cover the first paint.
// Keep this self-contained. The page inlines only this function's source, with no interpolated content.
function startEditionIntro() {
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const reloading = navigation?.type === "reload";
  const { hash, pathname, search } = window.location;
  if (hash === "#top") history.replaceState(history.state, "", pathname + search);
  if (motion.matches || navigation?.type === "back_forward") return;
  if (!reloading && (hash || window.scrollY)) return;

  const listeners = new AbortController();
  const { signal } = listeners;
  let stopped = false;
  let assetDeadline = 0;
  let animationDeadline = 0;

  const observer = new MutationObserver(preparePaper);
  const markupDeadline = window.setTimeout(end, 3500);

  if (reloading) {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    scrollToFront();
    window.addEventListener("pageshow", () => {
      if (!stopped) scrollToFront();
      window.setTimeout(() => { history.scrollRestoration = previousRestoration; }, 0);
    }, { once: true });
  }

  root.dataset.editionIntro = "pending";
  observer.observe(document.body, { childList: true, subtree: true });
  preparePaper();

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "PageDown" || event.key === "End") end();
  }, { signal });
  window.addEventListener("scroll", () => {
    if (!reloading && window.scrollY > 0) end();
  }, { signal, passive: true });
  window.addEventListener("wheel", end, { signal, passive: true });
  window.addEventListener("touchmove", end, { signal, passive: true });
  window.addEventListener("hashchange", end, { signal });
  window.addEventListener("pagehide", end, { signal });
  document.addEventListener("focusin", end, { signal });
  motion.addEventListener("change", () => {
    if (motion.matches) end();
  }, { signal });

  function scrollToFront() {
    if (window.scrollY) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function preparePaper() {
    const paper = document.getElementById("intro-sheet");
    const scene = paper?.closest<HTMLElement>(".intro-scene");
    const headline = document.querySelector("#front-title .headline-line:last-child > span");
    // Wait for the streamed paper and live headline before starting their shared timeline.
    if (!scene || !paper?.querySelector(".intro-fold-edge") || !headline) return;
    observer.disconnect();
    window.clearTimeout(markupDeadline);

    // Give the paper and its backdrop time to paint, with a limit for slow assets.
    const assets = Promise.allSettled([
      document.fonts.ready,
      ...Array.from(scene.querySelectorAll("img"), (image) => image.decode()),
    ]);
    const deadline = new Promise<void>((resolve) => {
      assetDeadline = window.setTimeout(resolve, 1050);
    });

    void Promise.race([assets, deadline]).then(() => {
      if (stopped) return;
      window.clearTimeout(assetDeadline);
      if (reloading) scrollToFront();

      const zoom = Math.max(
        (root.clientWidth + 24) / paper.offsetWidth,
        (window.innerHeight + 24) / paper.offsetHeight,
      ) * 1.19;
      root.style.setProperty("--intro-zoom", String(zoom));

      scene.addEventListener("animationend", (event) => {
        if (event.target === scene && event.animationName === "intro-dissolve") end();
      }, { signal });
      root.dataset.editionIntro = "playing";
      // The dissolve normally ends the intro. Use its CSS duration for the fallback too.
      const duration = Number.parseFloat(window.getComputedStyle(scene).animationDuration);
      animationDeadline = window.setTimeout(end, duration * 1000 + 500);
    });
  }

  function end() {
    if (stopped) return;
    stopped = true;
    observer.disconnect();
    listeners.abort();
    window.clearTimeout(markupDeadline);
    window.clearTimeout(assetDeadline);
    window.clearTimeout(animationDeadline);
    root.dataset.editionIntro = "played";
    root.style.removeProperty("--intro-zoom");
  }
}

function PrintedFrontPage({ printedAt }: { printedAt: string }) {
  // Each panel clips the same print at a different offset so the artwork aligns when flat.
  const page = <PrintedPageFace printedAt={printedAt} />;

  return (
    <div id="intro-sheet" className="intro-sheet">
      <div className="intro-paper-panel intro-paper-panel--upper">
        <div className="intro-paper-crop">{page}</div>
      </div>
      <div className="intro-paper-panel intro-paper-panel--lower">
        <div className="intro-paper-crop">{page}</div>
        <div className="intro-paper-curl">
          <div className="intro-paper-crop">{page}</div>
        </div>
      </div>
      <span className="intro-fold-edge" />
    </div>
  );
}

function PrintedPageFace({ printedAt }: { printedAt: string }) {
  return (
    <div className="intro-paper-face">
      <div className="intro-paper-stock">
        <Image
          src="/images/intro-newsprint.webp"
          alt=""
          fill
          sizes="(max-width: 700px) 82vw, 710px"
          loading="eager"
        />
      </div>
      <div className="intro-print-cover">
        <div className="intro-print-edition folio">
          <span>Vol. {edition.volume} — No. {edition.issue}</span>
          <Dateline printedAt={printedAt} />
          <span>{edition.location}</span>
        </div>
        <p className="intro-print-name">{edition.paper}</p>
        <div className="intro-print-index folio">
          <span>Front Page</span>
          <span>The Story</span>
          <span>Selected Work</span>
          <span>Classifieds</span>
        </div>
        <div className="intro-print-grid">
          <figure>
            <div className="photo intro-print-portrait">
              <Image
                src={edition.portrait.src}
                alt=""
                width={edition.portrait.width}
                height={edition.portrait.height}
                loading="eager"
                sizes="25vw"
              />
            </div>
            <figcaption>
              {edition.name} / {edition.role}
            </figcaption>
          </figure>
          <div>
            <p className="intro-print-label folio rubric">Special Portfolio Edition</p>
            <p className="intro-print-headline">
              {givenName}
              <br />
              <span className="headline-highlight">{familyName}</span>
            </p>
            <p className="intro-print-role">{edition.role}</p>
            <p className="intro-print-deck">{edition.frontPageDeck}</p>
            <p className="intro-print-lede">{edition.introduction}</p>
          </div>
          <div className="intro-print-dispatch">
            <p className="intro-print-label folio">✦ The Dispatch</p>
            <div className="photo intro-print-feature">
              <Image
                src={featuredProject.image.src}
                alt=""
                width={featuredProject.image.width}
                height={featuredProject.image.height}
                loading="eager"
                sizes="16vw"
              />
            </div>
            <p className="intro-print-story">{frontPageDispatch.headline}</p>
            <p>{frontPageDispatch.summary}</p>
          </div>
        </div>
        <div className="intro-print-below-fold">
          {edition.profile.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p>{featuredProject.description}</p>
        </div>
      </div>
      <span className="intro-paper-finish" />
    </div>
  );
}

export function EditionIntro({ printedAt }: { printedAt: string }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `(${startEditionIntro.toString()})();` }} />
      <div className="intro-scene" aria-hidden="true">
        <div className="intro-camera">
          <picture className="intro-wall">
            <source media="(orientation: portrait)" srcSet="/images/intro-wall-portrait.webp" />
            <Image
              src="/images/intro-wall-landscape.webp"
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          <PrintedFrontPage printedAt={printedAt} />
        </div>
        <div className="intro-passing-light" />
      </div>
    </>
  );
}
