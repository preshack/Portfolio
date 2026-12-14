import { edition, featuredProject, type Project } from "./edition";
import { absoluteUrl, siteUrl } from "./site";

const personId = `${siteUrl.origin}/#person`;
const websiteId = `${siteUrl.origin}/#website`;

export function personJsonLd() {
  return {
    "@type": "Person",
    "@id": personId,
    name: edition.name,
    url: absoluteUrl("/"),
    jobTitle: edition.role,
    description: edition.seo.description,
    image: absoluteUrl(edition.portrait.src),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Wisconsin–Green Bay",
      url: "https://www.uwgb.edu/",
    },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "University of Wisconsin–Green Bay",
      url: "https://www.uwgb.edu/",
    },
    knowsAbout: [
      "Computer Vision",
      "Biometric Security",
      "Deepfake Detection",
      "Agentic AI",
      "Machine Learning",
      "Satellite Image Segmentation",
      "Python",
      "PyTorch",
      "AWS",
    ],
    sameAs: edition.links.map((link) => link.url),
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: absoluteUrl("/"),
    name: edition.name,
    description: edition.seo.description,
    inLanguage: "en-US",
    publisher: { "@id": personId },
    mainEntity: { "@id": personId },
  };
}

export function profilePageJsonLd() {
  return {
    "@type": "ProfilePage",
    "@id": `${absoluteUrl("/")}#profile`,
    url: absoluteUrl("/"),
    name: edition.seo.title,
    description: edition.seo.description,
    inLanguage: "en-US",
    isPartOf: { "@id": websiteId },
    mainEntity: { "@id": personId },
    about: { "@id": personId },
  };
}

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [personJsonLd(), websiteJsonLd(), profilePageJsonLd()],
  };
}

export function projectJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        "@id": `${absoluteUrl(`/projects/${project.id}`)}#software`,
        name: project.name,
        headline: project.headline,
        description: project.seoDescription,
        codeRepository: project.repository,
        programmingLanguage: [
          "Python",
          "TypeScript",
          "JavaScript",
          "SQL",
        ].filter((language) => project.stack.includes(language)),
        author: { "@id": personId },
        image: absoluteUrl(project.image.src),
        url: absoluteUrl(`/projects/${project.id}`),
        dateCreated: project.year,
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Front Page",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Selected Work",
            item: `${absoluteUrl("/")}#selected-work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.name,
            item: absoluteUrl(`/projects/${project.id}`),
          },
        ],
      },
    ],
  };
}

export function featuredProjectJsonLd() {
  return projectJsonLd(featuredProject);
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
