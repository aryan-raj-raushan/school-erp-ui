import Link from "next/link";
import { DoorOpen } from "lucide-react";
import { EXAM_ROUTES } from "@/constants/exam.constants";

/** Shown wherever exam rooms are picked but the school has not added any yet. */
export function NoExamRoomsNotice() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-3 text-sm">
      <DoorOpen size={18} className="mt-0.5 shrink-0 text-muted-foreground" />
      <p className="text-muted-foreground">
        No exam rooms yet.{" "}
        <Link href={EXAM_ROUTES.hallDetails.create} className="font-medium text-primary hover:underline">
          Add a room
        </Link>{" "}
        (name, capacity and layout), then come back to assign seating.
      </p>
    </div>
  );
}
