export interface DependencyHealth {
  status: string;
  latencyMs: number;
  error?: string | null;
}

export interface SystemHealth {
  service: string;
  version: string;
  revision?: string | null;
  status: string;
  timestamp: string;
  uptime: string;
  database: DependencyHealth;
  storage: DependencyHealth;
  redis?: DependencyHealth | null;
}
