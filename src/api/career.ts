import { BaseAPI } from "./base.js";
import type { CareerFact, CareerFactCreate, CareerProfile } from "../types/career.js";
import type { RequestOptions } from "../types/common.js";

export class CareerAPI extends BaseAPI {
  /**
   * Retrieve user's global career profile.
   */
  async getProfile(options?: RequestOptions): Promise<CareerProfile> {
    return this.client.request<CareerProfile>("/api/openapi/career/profile", {
      ...options,
      method: "GET",
    });
  }

  /**
   * Update user's global career profile.
   */
  async updateProfile(data: CareerProfile, options?: RequestOptions): Promise<CareerProfile> {
    return this.client.request<CareerProfile>("/api/openapi/career/profile", {
      ...options,
      method: "PUT",
      body: data,
    });
  }

  /**
   * List career facts, optionally filtered by application.
   */
  async listFacts(applicationId?: string, options?: RequestOptions): Promise<CareerFact[]> {
    const path = applicationId
      ? `/api/openapi/career/facts?applicationId=${encodeURIComponent(applicationId)}`
      : "/api/openapi/career/facts";
    return this.client.request<CareerFact[]>(path, {
      ...options,
      method: "GET",
    });
  }

  /**
   * Create a new career fact.
   */
  async createFact(factData: CareerFactCreate, options?: RequestOptions): Promise<CareerFact> {
    return this.client.request<CareerFact>("/api/openapi/career/facts", {
      ...options,
      method: "POST",
      body: factData,
    });
  }

  /**
   * Delete a career fact by ID.
   */
  async deleteFact(factId: string, options?: RequestOptions): Promise<void> {
    await this.client.request<void>(`/api/openapi/career/facts/${factId}`, {
      ...options,
      method: "DELETE",
    });
  }
}
