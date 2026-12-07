export interface DocumentCounts {
  resumes: number;
  coverLetters: number;
  trashed: number;
  [key: string]: number;
}

export interface DocumentTrashInput {
  id: string;
  type?: "resume" | "cover-letter";
}
