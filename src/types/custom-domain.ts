export interface CustomDomain {
  domain: string;
  verified: boolean;
  dnsRecords?: Array<{
    type: string;
    name: string;
    value: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomDomainVerifyResult {
  verified: boolean;
  domain: string;
  message?: string;
}
