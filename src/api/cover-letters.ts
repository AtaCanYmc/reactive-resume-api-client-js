import { BaseAPI } from "./base.js";
import type {
  CoverLetter,
  CoverLetterCreate,
  CoverLetterExportFormat,
  CoverLetterUpdate,
} from "../types/cover-letter.js";
import type { RequestOptions } from "../types/common.js";

export class CoverLettersAPI extends BaseAPI {
  /**
   * List all cover letters for the authenticated user.
   */
  async list(
    params?: { limit?: number; offset?: number },
    options?: RequestOptions
  ): Promise<CoverLetter[]> {
    const qs = new URLSearchParams();
    if (params?.limit !== undefined) qs.set("limit", String(params.limit));
    if (params?.offset !== undefined) qs.set("offset", String(params.offset));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";

    const response = await this.client.request<
      CoverLetter[] | { items?: CoverLetter[]; data?: CoverLetter[] }
    >(`/api/openapi/cover-letters${suffix}`, {
      ...options,
      method: "GET",
    });

    if (Array.isArray(response)) return response;
    if (response && "items" in response && Array.isArray(response.items)) return response.items;
    if (response && "data" in response && Array.isArray(response.data)) return response.data;
    return [];
  }

  /**
   * Retrieve a specific cover letter by ID.
   */
  async get(letterId: string, options?: RequestOptions): Promise<CoverLetter> {
    return this.client.request<CoverLetter>(`/api/openapi/cover-letters/${letterId}`, {
      ...options,
      method: "GET",
    });
  }

  /**
   * Create a new cover letter.
   */
  async create(data: CoverLetterCreate, options?: RequestOptions): Promise<CoverLetter> {
    return this.client.request<CoverLetter>("/api/openapi/cover-letters", {
      ...options,
      method: "POST",
      body: data,
    });
  }

  /**
   * Update a cover letter.
   */
  async update(
    letterId: string,
    data: CoverLetterUpdate,
    options?: RequestOptions
  ): Promise<CoverLetter> {
    return this.client.request<CoverLetter>(`/api/openapi/cover-letters/${letterId}`, {
      ...options,
      method: "PATCH",
      body: data,
    });
  }

  /**
   * Delete a cover letter (moves to Trash).
   */
  async delete(letterId: string, options?: RequestOptions): Promise<void> {
    await this.client.request<void>(`/api/openapi/cover-letters/${letterId}`, {
      ...options,
      method: "DELETE",
    });
  }

  /**
   * Export cover letter as a downloadable file (pdf, docx, markdown, json).
   */
  async export(
    letterId: string,
    format: CoverLetterExportFormat = "pdf",
    options?: RequestOptions
  ): Promise<ArrayBuffer> {
    return this.client.request<ArrayBuffer>(
      `/api/openapi/cover-letters/${letterId}/exports/${format}`,
      {
        ...options,
        method: "GET",
      }
    );
  }
}
