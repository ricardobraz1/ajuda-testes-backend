"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  align?: "left" | "right";
  title?: string;
  children: ReactNode;
};

export function MessageBubble({ align = "left", title, children }: Props) {
  const isLeft = align === "left";

  return (
    <div
      className={cn("w-full flex", isLeft ? "justify-start" : "justify-end")}
    >
      <div
        className={cn(
          "max-w-3xl w-full rounded-2xl border shadow-sm p-4",
          isLeft
            ? "bg-white border-gray-200"
            : "bg-[#f5f3f1] border-gray-200 text-[#001428]"
        )}
      >
        {title && (
          <div
            className={cn(
              "text-xs font-semibold mb-2",
              isLeft ? "text-[#001428]" : "text-[#001428]/80"
            )}
          >
            {title}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
