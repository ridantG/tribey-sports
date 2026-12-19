"use client";

import { Megaphone, Send } from "lucide-react";
import { Button, Card, CardHeader, Empty, fieldClass } from "@/components/ui";
import type { Announcement } from "@/lib/tournament-data";

/** Read-only list; pass `onPost` to show the organiser's composer. */
export default function Announcements({
  items,
  onPost,
  title = "Announcements",
}: {
  items: Announcement[];
  onPost?: (text: string) => void;
  title?: string;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader title={title} sub={onPost ? "Broadcast to every registered team" : "From the organisers"} icon={<Megaphone size={16} />} />
      {onPost && (
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            const text = String(new FormData(e.currentTarget).get("text")).trim();
            if (text) onPost(text);
            e.currentTarget.reset();
          }}
        >
          <textarea
            name="text"
            required
            maxLength={280}
            rows={3}
            placeholder="Venue change, schedule update, reminders…"
            className={`${fieldClass} resize-none`}
          />
          <div className="flex justify-end">
            <Button variant="accent" size="sm">
              <Send /> Post to all teams
            </Button>
          </div>
        </form>
      )}
      {items.length === 0 ? (
        <div className="mt-3">
          <Empty>No announcements yet.</Empty>
        </div>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((a) => (
            <li key={a.id} className="rounded-control border border-line-soft bg-well px-3 py-2.5">
              <p className="text-sm text-ink">{a.text}</p>
              <p className="mt-0.5 text-xs text-subtle">{a.at}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
