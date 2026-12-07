import { BaseAPI } from "./base.js";
import type { SystemHealth } from "../types/health.js";
import type { RequestOptions } from "../types/common.js";

export class SystemAPI extends BaseAPI {
  /**
   * Retrieve system health and version details (/api/health).
   */
  async getHealth(options?: RequestOptions): Promise<SystemHealth> {
    return this.client.request<SystemHealth>("/api/health", { ...options, method: "GET" });
  }
}
