import { BaseAPI } from "./base.js";
import type { UploadedFile } from "../types/file.js";
import type { RequestOptions } from "../types/common.js";

export class FilesAPI extends BaseAPI {
  /**
   * Upload a file (e.g. profile picture up to 10MB).
   */
  async upload(
    file: Blob | Uint8Array | ArrayBuffer,
    filename = "picture.png",
    contentType = "image/png",
    options?: RequestOptions
  ): Promise<UploadedFile> {
    const formData = new FormData();
    let blob: Blob;
    if (file instanceof Blob) {
      blob = file;
    } else if (file instanceof ArrayBuffer) {
      blob = new Blob([file], { type: contentType });
    } else {
      blob = new Blob([new Uint8Array(file)], { type: contentType });
    }
    formData.append("file", blob, filename);

    return this.client.request<UploadedFile>("/api/openapi/files", {
      ...options,
      method: "POST",
      body: formData,
    });
  }

  /**
   * Delete a file by its filename or relative storage path.
   */
  async delete(filename: string, options?: RequestOptions): Promise<void> {
    await this.client.request<void>("/api/openapi/files", {
      ...options,
      method: "DELETE",
      body: { filename },
    });
  }
}
