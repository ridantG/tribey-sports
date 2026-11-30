import SportsSection from "@/components/sports/SportsSection";
import RunClubsSection from "@/components/run-clubs/RunClubsSection";

export default function Home() {
  return (
    <div className="space-y-8 py-4">
      <SportsSection />
      <RunClubsSection />
    </div>
  );
}
