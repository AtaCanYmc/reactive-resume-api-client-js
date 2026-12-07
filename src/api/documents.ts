import { BaseAPI } from "./base.js";
import type { DocumentCounts } from "../types/document.js";
import type { RequestOptions } from "../types/common.js";

export class DocumentsAPI extends BaseAPI {
  /**
   * Retrieve total counts of documents, cover letters, and trash items.
   */
  async getCounts(options?: RequestOptions): Promise<DocumentCounts> {
    return this.client.request<DocumentCounts>("/api/openapi/documents/counts", {
      ...options,
      method: "GET",
    });
  }

  /**
   * Move a document (resume or cover-letter) to trash for 30 days.
   */
  async trash(
    docType: "resume" | "cover-letter",
    docId: string,
    options?: RequestOptions
  ): Promise<void> {
    await this.client.request<void>(`/api/openapi/documents/${docType}/${docId}/trash`, {
      ...options,
      method: "PUT",
    });
  }

  /**
   * Restore a trashed document back to active documents.
   */
  async restore(
    docId: string,
    docType: "resume" | "cover-letter" = "resume",
    options?: RequestOptions
  ): Promise<void> {
    await this.client.request<void>("/api/openapi/documents/restore", {
      ...options,
      method: "POST",
      body: { id: docId, type: docType },
    });
  }

  /**
   * Permanently delete a document from trash.
   */
  async purge(
    docId: string,
    docType: "resume" | "cover-letter" = "resume",
    options?: RequestOptions
  ): Promise<void> {
    await this.client.request<void>("/api/openapi/documents/purge", {
      ...options,
      method: "POST",
      body: { id: docId, type: docType },
    });
  }
}
