import type { Resume, ResumeData } from "../types/resume.js";

const EMAIL_REGEX = /^[^@]+@[^@]+\.[^@]+$/;

export interface JsonResume {
  $schema?: string;
  basics?: {
    name?: string;
    label?: string;
    image?: string;
    email?: string;
    phone?: string;
    url?: string;
    summary?: string;
    location?: {
      address?: string;
      postalCode?: string;
      city?: string;
      countryCode?: string;
      region?: string;
    };
    profiles?: Array<{
      network?: string;
      username?: string;
      url?: string;
    }>;
  };
  work?: Array<Record<string, unknown>>;
  volunteer?: Array<Record<string, unknown>>;
  education?: Array<Record<string, unknown>>;
  awards?: Array<Record<string, unknown>>;
  certificates?: Array<Record<string, unknown>>;
  publications?: Array<Record<string, unknown>>;
  skills?: Array<Record<string, unknown>>;
  languages?: Array<Record<string, unknown>>;
  interests?: Array<Record<string, unknown>>;
  references?: Array<Record<string, unknown>>;
  projects?: Array<Record<string, unknown>>;
  meta?: Record<string, unknown>;
}

/**
 * Validate an object against the standard JSON Resume schema.
 */
export function validateJsonResume(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, errors: ["Root object must be a dictionary"] };
  }

  const record = data as Record<string, unknown>;
  if (record.basics !== undefined) {
    if (!record.basics || typeof record.basics !== "object" || Array.isArray(record.basics)) {
      errors.push("Field 'basics' must be an object");
    } else {
      const basics = record.basics as Record<string, unknown>;
      if (basics.email !== undefined && (typeof basics.email !== "string" || !EMAIL_REGEX.test(basics.email))) {
        errors.push(`Invalid email format in basics: '${String(basics.email)}'`);
      }
      if (basics.profiles !== undefined && !Array.isArray(basics.profiles)) {
        errors.push("'basics.profiles' must be an array");
      }
    }
  }

  const listFields = [
    "work",
    "volunteer",
    "education",
    "awards",
    "certificates",
    "publications",
    "skills",
    "languages",
    "interests",
    "references",
    "projects",
  ];
  for (const field of listFields) {
    if (record[field] !== undefined && !Array.isArray(record[field])) {
      errors.push(`Field '${field}' must be an array`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Convert a Reactive Resume object (or ResumeData) to standard JSON Resume format.
 */
export function toJsonResume(resume: Resume | ResumeData): JsonResume {
  const data: ResumeData = "data" in resume && resume.data ? (resume.data as ResumeData) : (resume as ResumeData);
  const basics = (data.basics ?? {}) as Record<string, unknown>;
  const sections = (data.sections ?? {}) as Record<string, { items?: Array<Record<string, unknown>> }>;

  const mapItems = (key: string) => sections[key]?.items ?? [];

  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: (basics.name as string) ?? "",
      label: (basics.headline as string) ?? "",
      email: (basics.email as string) ?? "",
      phone: (basics.phone as string) ?? "",
      url: typeof basics.url === "object" && basics.url ? ((basics.url as Record<string, string>).href ?? "") : "",
      summary: ((data as unknown as Record<string, unknown>).summary as { content?: string } | undefined)?.content ?? "",
      location: basics.location ? { address: String(basics.location) } : undefined,
      profiles: mapItems("profiles").map((p) => ({
        network: String(p.network ?? ""),
        username: String(p.username ?? ""),
        url: typeof p.url === "object" && p.url ? String((p.url as Record<string, unknown>).href ?? "") : "",
      })),
    },
    work: mapItems("experience").map((item) => ({
      name: item.company ?? "",
      position: item.position ?? "",
      summary: item.summary ?? "",
      location: item.location ?? "",
    })),
    education: mapItems("education").map((item) => ({
      institution: item.institution ?? "",
      area: item.area ?? "",
      studyType: item.studyType ?? "",
      score: item.score ?? "",
    })),
    skills: mapItems("skills").map((item) => ({
      name: item.name ?? "",
      level: item.level ?? "",
      keywords: item.keywords ?? [],
    })),
    projects: mapItems("projects").map((item) => ({
      name: item.name ?? "",
      description: item.description ?? "",
      keywords: item.keywords ?? [],
    })),
    languages: mapItems("languages").map((item) => ({
      language: item.name ?? "",
      fluency: item.level ?? "",
    })),
    awards: mapItems("awards").map((item) => ({
      title: item.title ?? "",
      awarder: item.awarder ?? "",
      summary: item.summary ?? "",
    })),
    certificates: mapItems("certifications").map((item) => ({
      name: item.name ?? "",
      issuer: item.issuer ?? "",
    })),
    publications: mapItems("publications").map((item) => ({
      name: item.name ?? "",
      publisher: item.publisher ?? "",
      summary: item.summary ?? "",
    })),
    volunteer: mapItems("volunteer").map((item) => ({
      organization: item.organization ?? "",
      position: item.position ?? "",
      summary: item.summary ?? "",
    })),
    interests: mapItems("interests").map((item) => ({
      name: item.name ?? "",
      keywords: item.keywords ?? [],
    })),
    references: mapItems("references").map((item) => ({
      name: item.name ?? "",
      reference: item.description ?? "",
    })),
  };
}

/**
 * Convert a standard JSON Resume object into Reactive Resume ResumeData.
 */
export function fromJsonResume(jsonResume: JsonResume): ResumeData {
  const basics = jsonResume.basics ?? {};
  const makeSection = (id: string, name: string, items: Array<Record<string, unknown>>) => ({
    id,
    name,
    columns: 1,
    separateLinks: true,
    visible: true,
    items,
  });

  return {
    basics: {
      name: basics.name ?? "",
      headline: basics.label ?? "",
      email: basics.email ?? "",
      phone: basics.phone ?? "",
      location: basics.location?.address ?? basics.location?.city ?? "",
      url: { label: "", href: basics.url ?? "" },
      customFields: [],
      picture: {
        url: basics.image ?? "",
        size: 64,
        aspectRatio: 1,
        borderRadius: 0,
        effects: { hidden: false, border: false, grayscale: false },
      },
    },
    summary: {
      id: "summary",
      name: "Summary",
      columns: 1,
      separateLinks: true,
      visible: true,
      content: basics.summary ?? "",
    },
    sections: {
      profiles: makeSection(
        "profiles",
        "Profiles",
        (basics.profiles ?? []).map((p, idx) => ({
          id: `profile-${idx}`,
          visible: true,
          network: p.network ?? "",
          username: p.username ?? "",
          icon: (p.network ?? "").toLowerCase(),
          url: { label: "", href: p.url ?? "" },
        }))
      ),
      experience: makeSection(
        "experience",
        "Experience",
        (jsonResume.work ?? []).map((w, idx) => ({
          id: `exp-${idx}`,
          visible: true,
          company: String(w.name ?? ""),
          position: String(w.position ?? ""),
          location: String(w.location ?? ""),
          date: "",
          summary: String(w.summary ?? ""),
          url: { label: "", href: String(w.url ?? "") },
        }))
      ),
      education: makeSection(
        "education",
        "Education",
        (jsonResume.education ?? []).map((e, idx) => ({
          id: `edu-${idx}`,
          visible: true,
          institution: String(e.institution ?? ""),
          studyType: String(e.studyType ?? ""),
          area: String(e.area ?? ""),
          score: String(e.score ?? ""),
          date: "",
          summary: "",
          url: { label: "", href: "" },
        }))
      ),
      skills: makeSection(
        "skills",
        "Skills",
        (jsonResume.skills ?? []).map((s, idx) => ({
          id: `skill-${idx}`,
          visible: true,
          name: String(s.name ?? ""),
          description: String(s.level ?? ""),
          level: 0,
          keywords: Array.isArray(s.keywords) ? s.keywords.map(String) : [],
        }))
      ),
      projects: makeSection(
        "projects",
        "Projects",
        (jsonResume.projects ?? []).map((p, idx) => ({
          id: `proj-${idx}`,
          visible: true,
          name: String(p.name ?? ""),
          description: String(p.description ?? ""),
          date: "",
          summary: "",
          keywords: Array.isArray(p.keywords) ? p.keywords.map(String) : [],
          url: { label: "", href: String(p.url ?? "") },
        }))
      ),
    },
  } as unknown as ResumeData;
}
