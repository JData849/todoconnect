"use client";
import CountUp from "react-countup";

export function TeamPointsHeader({
  teamPoints,
  partnerName,
}: {
  teamPoints: number;
  partnerName?: string | null;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Shared Dashboard</h1>
          <p className="text-sm text-gray-500">
            You and {partnerName || "your partner"} share these points together.
          </p>
        </div>
        <div className="flex flex-col items-center sm:items-end">
          <span className="text-sm text-gray-500 uppercase tracking-wide">
            Team Points
          </span>
          <span className="text-3xl font-bold text-indigo-600">
            <CountUp end={teamPoints} duration={1.2} separator="," />
          </span>
        </div>
      </div>
    </section>
  );
}
