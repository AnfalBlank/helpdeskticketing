"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rating({
  value,
  size = 16,
  onChange,
  readOnly = true
}: {
  value: number;
  size?: number;
  onChange?: (n: number) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= Math.round(value);
        return (
          <button
            key={n}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(n)}
            className={cn(
              "p-0.5 transition",
              !readOnly && "hover:scale-110"
            )}
          >
            <Star
              width={size}
              height={size}
              className={cn(
                active
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
