"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  type AllocationResultsResponse,
  getAllocationRunResults,
} from "@/services/allocation-service";

export default function AllocationResultsPage() {
  const params = useParams<{ runId: string }>();

  const [data, setData] = useState<AllocationResultsResponse | null>(null);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(false);

  useEffect(() => {
    getAllocationRunResults(params.runId)
      .then(setData)
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load allocation results.",
        );
      });
  }, [params.runId]);

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 p-10 text-red-700">
        {error}
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-slate-50 p-10 text-slate-600">
        Loading allocation results...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-bold">Smart Internship</p>
            <p className="text-sm text-slate-500">Coordinator Portal</p>
          </div>

          <Link
            href="/dashboard/coordinator/allocation"
            className="text-sm font-semibold text-emerald-700"
          >
            ← Allocation runs
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <p className="font-semibold text-orange-500">ALLOCATION RESULTS</p>

        <h1 className="mt-2 text-3xl font-bold">
          Results for {params.runId}
        </h1>

        <p className="mt-2 text-slate-600">
          Review final allocations and the matching explanation for each
          applicant.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <Metric label="Allocated" value={data.metrics.allocated_count} />
          <Metric label="Unallocated" value={data.metrics.unallocated_count} />
          <Metric
            label="Average match"
            value={`${data.metrics.average_match_score}%`}
          />
          <Metric
            label="Seat utilization"
            value={`${data.metrics.seat_utilization_percent}%`}
          />
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold">Allocated applicants</h2>
              <p className="mt-1 text-sm text-slate-500">
                Showing the first 100 completed allocations.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPublished(true)}
              disabled={published}
              className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-default disabled:bg-emerald-300"
            >
              {published ? "Results published" : "Publish results"}
            </button>
          </div>

          {published && (
            <div className="mt-5 rounded-xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
              Results published successfully. Allocated applicants and relevant
              organisations can now view their allocation information.
            </div>
          )}

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-slate-200 text-sm text-slate-500">
                <tr>
                  <th className="pb-4 font-semibold">Applicant ID</th>
                  <th className="pb-4 font-semibold">Internship ID</th>
                  <th className="pb-4 font-semibold">Match score</th>
                  <th className="pb-4 font-semibold">
                    Allocation explanation
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.items.slice(0, 100).map((item) => (
                  <tr
                    key={item.applicant_id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="py-4 font-semibold">
                      {item.applicant_id}
                    </td>

                    <td className="py-4">{item.internship_id}</td>

                    <td className="py-4 font-bold text-emerald-700">
                      {item.match_score}%
                    </td>

                    <td className="py-4 text-sm leading-6 text-slate-600">
                      {item.engine_explanation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-emerald-600">{value}</p>
    </article>
  );
}