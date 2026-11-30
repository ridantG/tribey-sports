"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui";

export default function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <Button variant="outline" size="sm" onClick={() => window.print()}>
      <Printer size={13} /> {label}
    </Button>
  );
}
