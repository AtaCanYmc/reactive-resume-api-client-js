export type CoverLetterExportFormat = "pdf" | "docx" | "markdown" | "json";

export interface CoverLetter {
  id: string;
  name: string;
  slug: string;
  userId?: string | null;
  content: string;
  tags: string[];
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown> | null;
}

export interface CoverLetterCreate {
  title: string;
  slug?: string;
  content?: string;
  tags?: string[];
}

export interface CoverLetterUpdate {
  title?: string;
  name?: string;
  slug?: string;
  content?: string;
  tags?: string[];
  isLocked?: boolean;
  metadata?: Record<string, unknown>;
}
