export interface ComplianceAuditResult {
  id: string;
  evidence_id: string | null;
  action_id: string | null;
  agent_name: string | null;
  action_type: string | null;
  action_timestamp: string | null;
  compliance_status: string;
  verification_status: string | null;
  route: string;
  policy_id: string | null;
  policy_version: string | null;
  violation_type: string | null;
  severity: string | null;
  reason: string | null;
  decision_supported: boolean | null;
  evidence_integrity: string | null;
  verification_reason: string | null;
  issues?: any;
  missing_evidence?: any;
  evidence_json?: any;
  created_at: string;
  verified_at: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FilterOptions {
  agent_names: string[];
  compliance_statuses: string[];
  verification_statuses: string[];
  severities: string[];
  routes: string[];
}

export interface FilterState {
  search: string;
  agent_name: string;
  compliance_status: string;
  verification_status: string;
  severity: string;
  route: string;
}

export interface SummaryStats {
  total: number;
  violations: number;
  compliant: number;
  pending_verification: number;
}

