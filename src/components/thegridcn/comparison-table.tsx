"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ComparisonTableProps extends React.HTMLAttributes<HTMLDivElement> {
  columns: { name: string; highlighted?: boolean }[];
  features: { name: string; values: (boolean | string)[] }[];
  label?: string;
}

export function ComparisonTable({
  features,
  columns,
  label,
  className,
  ...props
}: ComparisonTableProps) {
  // Stagger row reveal
  const [revealedRow, setRevealedRow] = React.useState(-1);
  React.useEffect(() => {
    let row = 0;
    const interval = setInterval(() => {
      setRevealedRow(row);
      row++;
      if (row >= features.length) {
        clearInterval(interval);
      }
    }, 60);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div
      data-slot="tron-comparison-table"
      className={cn(
        "relative overflow-hidden rounded border border-primary/30 bg-card/80 backdrop-blur-sm",
        className
      )}
      {...props}
    >
      {/* Scanline overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,0,0,0.03)_2px,rgba(0,0,0,0.03)_4px)]" />

      {label ? (
        <div className="border-primary/20 border-b px-4 py-2 text-[10px] text-foreground/50 uppercase tracking-widest">
          {label}
        </div>
      ) : null}

      <div className="relative overflow-x-auto">
        <table className="w-full border-collapse">
          {/* Header */}
          <thead>
            <tr>
              <th className="border-primary/20 border-b px-4 py-3 text-left font-mono text-[10px] text-foreground/40 uppercase tracking-widest">
                Feature
              </th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  className={cn(
                    "border-primary/20 border-b border-l px-4 py-3 text-center font-mono text-[10px] uppercase tracking-widest",
                    col.highlighted
                      ? "bg-primary/5 text-primary"
                      : "text-foreground/50"
                  )}
                >
                  {col.name}
                  {col.highlighted ? (
                    <div className="mx-auto mt-1 h-px w-8 bg-primary/40" />
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {features.map((feature, ri) => (
              <tr
                key={ri}
                className={cn(
                  "transition-[transform,translate,opacity,background-color] duration-300",
                  ri <= revealedRow ? "opacity-100" : "translate-y-1 opacity-0",
                  ri % 2 === 0 ? "bg-transparent" : "bg-foreground/[0.02]"
                )}
              >
                <td className="border-primary/10 border-b px-4 py-2.5 font-mono text-foreground/70 text-xs">
                  {feature.name}
                </td>
                {feature.values.map((val, ci) => (
                  <td
                    key={ci}
                    className={cn(
                      "border-primary/10 border-b border-l px-4 py-2.5 text-center font-mono text-xs",
                      columns[ci]?.highlighted && "bg-primary/5"
                    )}
                  >
                    {typeof val === "boolean" ? (
                      val ? (
                        <span className="inline-block text-primary">
                          <svg
                            aria-hidden="true"
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                            className="inline"
                          >
                            <path
                              d="M3 7l3 3 5-6"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      ) : (
                        <span className="inline-block text-foreground/20">
                          —
                        </span>
                      )
                    ) : (
                      <span className="text-foreground/60">{val}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Corner decorations */}
      <div className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-primary/50 border-t-2 border-l-2" />
      <div className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-primary/50 border-t-2 border-r-2" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-primary/50 border-b-2 border-l-2" />
      <div className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-primary/50 border-r-2 border-b-2" />
    </div>
  );
}
