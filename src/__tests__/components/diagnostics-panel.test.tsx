import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiagnosticsPanel } from "@/components/thegridcn/diagnostics-panel";

const metrics = [
  { label: "CPU", value: 40 },
  { label: "Memory", value: 55 },
];

const barWidth = (label: string) =>
  screen
    .getByText(label)
    .closest(".space-y-1")
    ?.querySelector<HTMLElement>("[style]")?.style.width;

describe("DiagnosticsPanel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fills the bar of a metric added after mount", () => {
    const { rerender } = render(<DiagnosticsPanel metrics={metrics} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(barWidth("CPU")).toBe("40%");

    rerender(
      <DiagnosticsPanel
        metrics={[...metrics, { label: "Network", value: 70 }]}
      />
    );
    act(() => vi.advanceTimersByTime(1000));
    expect(barWidth("Network")).toBe("70%");
  });
});
