"use client";

import { Megaphone, Send } from "lucide-react";
import { Button, Card, CardHeader, fieldClass } from "@/components/ui";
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
    <Card className="p-4">
      <CardHeader title={title} sub={onPost ? "Broadcast to every registered team" : "From the organisers"} icon={<Megaphone size={14} />} />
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
            <Button variant="accent" size="sm" className="py-2!">
              <Send size={13} /> Post to all teams
            </Button>
          </div>
        </form>
      )}
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500">No announcements yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((a) => (
            <li key={a.id} className="rounded-lg bg-slate-50 px-3 py-2">
              <p className="text-xs text-slate-800">{a.text}</p>
              <p className="mt-0.5 text-[10px] text-slate-500">{a.at}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
