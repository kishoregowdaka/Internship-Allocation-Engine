import Link from "next/link";

export default function CoordinatorReportsPage() {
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
            className="text-sm font-semibold text-emerald-700"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <p className="font-semibold text-orange-500">REPORTS</p>

        <h1 className="mt-2 text-3xl font-bold">Allocation performance report</h1>

        <p className="mt-2 text-slate-600">
          Summary of the latest allocation cycle and platform activity.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <Metric label="Eligible applicants" value="1,000" color="text-emerald-600" />
          <Metric label="Available seats" value="920" color="text-blue-700" />
          <Metric label="Allocated applicants" value="920" color="text-emerald-600" />
          <Metric label="Unallocated applicants" value="80" color="text-orange-600" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Latest allocation run</h2>

            <div className="mt-6 space-y-5">
              <ReportRow
                label="Seat utilization"
                value="100%"
                width="100%"
                color="bg-emerald-500"
              />
              <ReportRow
                label="Average match score"
                value="89.7%"
                width="89.7%"
                color="bg-blue-600"
              />
              <ReportRow
                label="Allocation success rate"
                value="92%"
                width="92%"
                color="bg-orange-500"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">System status</h2>

            <div className="mt-6 space-y-4">
              <StatusItem
                title="Applicant profiles"
                text="1,000 eligible applicant profiles included."
                color="bg-emerald-600"
              />
              <StatusItem
                title="Internship opportunities"
                text="80 active opportunities with 920 total seats."
                color="bg-blue-600"
              />
              <StatusItem
                title="Allocation result"
                text="Latest allocation run completed successfully."
                color="bg-orange-500"
              />
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Report actions</h2>

          <div className="mt-5 flex flex-wrap gap-4">
            <Link
              href="/dashboard/coordinator/allocation"
              className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              View allocation runs
            </Link>

            <Link
              href="/dashboard/coordinator/applicants"
              className="rounded-lg border border-emerald-600 px-5 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              Review applicants
            </Link>
          </div>
        </section>
      </section>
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

function ReportRow({
  label,
  value,
  width,
  color,
}: {
  label: string;
  value: string;
  width: string;
  color: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm font-semibold">
        <span>{label}</span>
        <span>{value}</span>
      </div>

      <div className="mt-2 h-3 rounded-full bg-slate-100">
        <div
          className={`h-3 rounded-full ${color}`}
          style={{ width }}
        />
      </div>
    </div>
  );
}

function StatusItem({
  title,
  text,
  color,
}: {
  title: string;
  text: string;
  color: string;
}) {
  return (
    <div className="flex gap-3">
      <div className={`mt-1 h-3 w-3 rounded-full ${color}`} />

      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-slate-600">{text}</p>
      </div>
    </div>
  );
}