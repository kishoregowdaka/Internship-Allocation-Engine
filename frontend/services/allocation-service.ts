import { apiGet, apiPost } from "./api-client";

export type AllocationSummary = {
  allocated_count: number;
  unallocated_count: number;
  average_match_score: number;
  seat_utilization: number;
  policy_compliance: boolean;
};

export type AllocationRun = {
  allocation_run_id: string;
  name: string;
  status: "completed";
  created_at: string;
  summary: AllocationSummary;
};

export function startAllocationRun(name: string) {
  return apiPost<AllocationRun>("/allocation/runs/demo", { name });
}

export function getAllocationRuns() {
  return apiGet<{ items: AllocationRun[] }>("/allocation/runs");
}

export type AllocationResultsResponse = {
  items: {
    applicant_id: string;
    internship_id: string;
    match_score: number;
    status: "allocated";
    engine_explanation: string;
  }[];
  metrics: {
    applicant_count: number;
    internship_count: number;
    total_seats: number;
    allocated_count: number;
    unallocated_count: number;
    seat_utilization_percent: number;
    average_match_score: number;
    solve_time_seconds: number;
    solver_status: string;
  };
};

export function getAllocationRunResults(runId: string) {
  return apiGet<AllocationResultsResponse>(
    `/allocation/runs/${runId}/results`,
  );
}