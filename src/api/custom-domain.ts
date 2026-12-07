import { BaseAPI } from "./base.js";
import type { CustomDomain, CustomDomainVerifyResult } from "../types/custom-domain.js";
import type { RequestOptions } from "../types/common.js";

export class CustomDomainAPI extends BaseAPI {
  /**
   * Get custom domain configuration, DNS target, and verification status.
   */
  async get(options?: RequestOptions): Promise<CustomDomain> {
    return this.client.request<CustomDomain>("/api/openapi/custom-domain", {
      ...options,
      method: "GET",
    });
  }

  /**
   * Configure or update custom domain hostname.
   */
  async set(hostname: string, options?: RequestOptions): Promise<CustomDomain> {
    return this.client.request<CustomDomain>("/api/openapi/custom-domain", {
      ...options,
      method: "PUT",
      body: { hostname },
    });
  }

  /**
   * Trigger DNS verification for the configured custom domain.
   */
  async verify(options?: RequestOptions): Promise<CustomDomainVerifyResult> {
    return this.client.request<CustomDomainVerifyResult>(
      "/api/openapi/custom-domain/verify",
      { ...options, method: "POST" }
    );
  }

  /**
   * Remove custom domain configuration.
   */
  async delete(options?: RequestOptions): Promise<void> {
    await this.client.request<void>("/api/openapi/custom-domain", {
      ...options,
      method: "DELETE",
    });
  }
}
