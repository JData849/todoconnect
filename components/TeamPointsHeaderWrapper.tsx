"use client";
import { TeamPointsHeader } from "./TeamPointsHeader";

export default function TeamPointsHeaderWrapper({
  teamPoints,
  partnerName,
}: {
  teamPoints: number;
  partnerName?: string | null;
}) {
  return <TeamPointsHeader teamPoints={teamPoints} partnerName={partnerName} />;
}
