import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OfficialSeal, PencilMark } from "../../_components/editorial-details";
import {
  edition,
  getProject,
  type Project,
} from "../../edition";
import { projectJsonLd, serializeJsonLd } from "../../seo";
import { absoluteUrl } from "../../site";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return edition.projects.map((project) => ({ id: project.id }));
}

function projectImageSize(project: Project) {
  return { width: project.image.width, height: project.image.height };
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  if (!project) return {};

  const url = `/projects/${project.id}`;
  const imageUrl = absoluteUrl(project.image.src);

  return {
    title: project.seoTitle,
    description: project.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: edition.name,
      locale: "en_US",
      title: `${project.name}: ${project.headline}`,
      description: project.seoDescription,
      url: absoluteUrl(url),
      images: [
        {
          url: imageUrl,
          ...projectImageSize(project),
          alt: project.image.alt,
          type: "image/webp",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name}: ${project.headline}`,
      description: project.seoDescription,
      images: [
        {
          url: imageUrl,
          ...projectImageSize(project),
          alt: project.image.alt,
        },
      ],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();

  const related = edition.projects
    .filter((candidate) => candidate.id !== project.id)
    .slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(projectJsonLd(project)) }}
      />
      <a className="skip-link" href="#project-content">
        Skip to the project story
      </a>
      <main id="front-page" className="project-main" tabIndex={-1}>
        <header className="project-masthead max-shell">
          <div className="edition-line folio">
            <span>
              Vol. {edition.volume} — No. {edition.issue}
            </span>
            <span>Project Dispatch</span>
            <span>Established {edition.established}</span>
          </div>
          <div className="project-masthead-bar">
            <p className="paper-name project-paper">{edition.paper}</p>
            <Link href="/" className="folio project-home-link">
              Front Page
            </Link>
          </div>
          <nav className="section-index folio" aria-label="Breadcrumb">
            <Link href="/">Front Page</Link>
            <Link href="/#selected-work">Selected Work</Link>
            <span aria-current="page">{project.name}</span>
          </nav>
        </header>

        <div className="edition-page max-shell project-edition" id="project-content" tabIndex={-1}>
          <header className="project-header">
            <p className="folio rubric project-kicker">
              {project.desk} <span> / </span> Filed{" "}
              <time dateTime={project.year}>{project.year}</time>
            </p>
            <h1>{project.name}</h1>
            <p className="project-headline">{project.headline}</p>
            <p className="project-standfirst">{project.description}</p>
            <p className="project-byline folio">
              By {edition.name} <span> / </span> {edition.location}
            </p>
          </header>

          <figure className="project-hero">
            <div className="photo project-hero-photo printed-photo">
              <Image
                src={project.image.src}
                alt={project.image.alt}
                width={project.image.width}
                height={project.image.height}
                preload
                sizes="(max-width: 760px) 92vw, 74vw"
              />
            </div>
            <figcaption>{project.image.caption}</figcaption>
          </figure>

          <div className="project-body-grid">
            <article className="project-article" aria-labelledby="project-report-title">
              <div className="section-rail folio">
                <span>The Report</span>
                <span>{project.name}</span>
              </div>
              <h2 id="project-report-title">What was built</h2>
              {project.details.map((paragraph, index) => (
                <p key={paragraph} className={index === 0 ? "dropcap" : undefined}>
                  {paragraph}
                </p>
              ))}

              <h2>Source and records</h2>
              <p>
                The public repository carries the code, setup notes and the project
                documentation. Read the source before relying on any result, and treat
                the repository&apos;s stated limits as part of the finding.
              </p>
              <div className="article-links project-links">
                {project.repository && (
                  <a
                    href={project.repository}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${project.name} source code on GitHub`}
                  >
                    {project.name} source on GitHub
                  </a>
                )}
                {project.action && (
                  <a href={project.action.url} target="_blank" rel="noreferrer">
                    {project.action.label}
                  </a>
                )}
              </div>
            </article>

            <aside className="project-aside" aria-label="Project details">
              <div className="project-seal">
                <OfficialSeal />
                <p className="folio">Filed in Green Bay</p>
              </div>
              <dl className="project-facts">
                <div>
                  <dt className="folio rubric">Desk</dt>
                  <dd>{project.desk}</dd>
                </div>
                <div>
                  <dt className="folio rubric">Filed</dt>
                  <dd>
                    <time dateTime={project.year}>{project.year}</time>
                  </dd>
                </div>
                <div>
                  <dt className="folio rubric">Build</dt>
                  <dd>{project.stack}</dd>
                </div>
                <div>
                  <dt className="folio rubric">Author</dt>
                  <dd>{edition.name}</dd>
                </div>
              </dl>

              <div className="project-more">
                <p className="folio rubric">More from the edition</p>
                <ul>
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link href={`/projects/${item.id}`}>
                        <span>{item.name}</span>
                        {item.headline}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          <div className="project-return">
            <Link href="/#selected-work" className="text-link pencil-anchor">
              Back to Selected Work
              <PencilMark shape="arrow" />
            </Link>
          </div>
        </div>

        <footer className="project-footer">
          <div className="max-shell end-meta folio">
            <small>
              © {edition.established} {edition.name}
            </small>
            <Link href="/">Return to the front page</Link>
          </div>
        </footer>
      </main>
    </>
  );
}
