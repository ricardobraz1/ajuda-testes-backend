"use client";

import { ReactNode } from "react";

type Props = {
  /** "left" = resposta da AI, "right" = sua mensagem */
  align?: "left" | "right";
  /** Texto acima do balão (opcional) */
  title?: string;
  children: ReactNode;
};

export function MessageBubble({ align = "left", title, children }: Props) {
  const isLeft = align === "left";

  return (
    <div className={`w-full flex ${isLeft ? "justify-start" : "justify-end"}`}>
      <div
        className={[
          "max-w-3xl w-full",
          "rounded-2xl border shadow-sm",
          isLeft
            ? "bg-white border-gray-200"
            : "bg-[#001428] border-[#001428] text-white",
        ].join(" ")}
      >
        {title && (
          <div
            className={[
              "px-4 pt-3 text-xs font-semibold",
              isLeft ? "text-[#001428]" : "text-white/80",
            ].join(" ")}
          >
            {title}
          </div>
        )}

        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
