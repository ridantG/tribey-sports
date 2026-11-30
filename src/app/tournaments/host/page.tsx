import type { Metadata } from "next";
import HostWizard from "@/components/tournaments/HostWizard";

export const metadata: Metadata = { title: "Host a tournament • Tribey" };

export default function Page() {
  return <HostWizard />;
}
