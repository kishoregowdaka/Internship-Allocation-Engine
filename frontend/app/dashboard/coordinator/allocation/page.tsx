"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  type AllocationRun,
  getAllocationRuns,
  startAllocationRun,
} from "@/services/allocation-service";

export default function AllocationRunsPage() {
  const [runs, setRuns] = useState<AllocationRun[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showRunForm, setShowRunForm] = useState(false);
  const [runName, setRunName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getAllocationRuns()
      .then(({ items }) => setRuns(items))
      .catch(() => {});
  }, []);

  async function handleStartAllocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!runName.trim()) {
      return;
    }

    setIsRunning(true);
    setMessage("");
    setError("");

    try {
      const run = await startAllocationRun(runName.trim());

      setRuns((currentRuns) => [run, ...currentRuns]);
      setRunName("");
      setShowRunForm(false);

      setMessage(`"${run.name}" completed successfully.`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to start allocation.",
      );
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard/coordinator"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white">
              SI
            </div>

            <div>
              <p className="font-bold">Smart Internship</p>
              <p className="text-sm text-slate-500">Coordinator Portal</p>
            </div>
          </Link>

          <Link
            href="/dashboard/coordinator"
            className="text-sm font-semibold text-slate-600 hover:text-emerald-700"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <p className="font-semibold text-orange-500">ALLOCATION RUNS</p>

        <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold">Run and monitor allocation</h1>

            <p className="mt-2 max-w-2xl text-slate-600">
              Process eligible applicants and available internship opportunities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRunForm(true)}
            className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Start allocation run
          </button>
        </div>

        {message && (
          <p className="mt-6 rounded-xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 px-5 py-4 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Metric label="Eligible applicants" value="1,000" color="text-emerald-600" />
          <Metric label="Internship opportunities" value="80" color="text-blue-700" />
          <Metric label="Available seats" value="920" color="text-orange-600" />
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Allocation run history</h2>

          <p className="mt-1 text-sm text-slate-500">
            Review completed allocation runs and their results.
          </p>

          {runs.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
              No allocation run is available yet.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {runs.map((run) => (
                <article
                  key={run.allocation_run_id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold">{run.name}</h3>

                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          Completed
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        {run.allocation_run_id} ·{" "}
                        {new Date(run.created_at).toLocaleString()}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/coordinator/allocation/${run.allocation_run_id}`}
                      className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                    >
                      View results
                    </Link>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-4">
                    <RunMetric label="Allocated" value={run.summary.allocated_count} />
                    <RunMetric label="Unallocated" value={run.summary.unallocated_count} />
                    <RunMetric
                      label="Average match"
                      value={`${run.summary.average_match_score}%`}
                    />
                    <RunMetric
                      label="Seat utilization"
                      value={`${run.summary.seat_utilization}%`}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {showRunForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold">Start allocation run</h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Give this allocation run a clear name so it can be identified later.
            </p>

            <form onSubmit={handleStartAllocation} className="mt-6">
              <label
                htmlFor="runName"
                className="block text-sm font-semibold text-slate-700"
              >
                Allocation run name
              </label>

              <input
                id="runName"
                value={runName}
                onChange={(event) => setRunName(event.target.value)}
                placeholder="Example: August 2026 Initial Allocation"
                required
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowRunForm(false);
                    setRunName("");
                  }}
                  className="rounded-lg px-4 py-2.5 font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isRunning || !runName.trim()}
                  className="rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  {isRunning ? "Running..." : "Run allocation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function Metric({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-3 text-3xl font-bold ${color}`}>{value}</p>
    </article>
  );
}

function RunMetric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs font-bold text-slate-500">{label.toUpperCase()}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}