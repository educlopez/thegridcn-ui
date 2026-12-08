import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundToggle } from "@/components/sounds/sound-toggle";
import { SoundPad } from "@/components/thegridcn/sound-pad";
import { SoundSequence } from "@/components/thegridcn/sound-sequence";
import { playGridSound, setGridSoundEnabled } from "@/lib/grid-sounds";

function stubStorage() {
  const entries = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  });
}

afterEach(() => {
  cleanup();
  setGridSoundEnabled(false);
  vi.unstubAllGlobals();
});

describe("Grid Sounds", () => {
  it("keeps the in-memory preference across subscriber remounts when storage is blocked", () => {
    const blocked = () => {
      throw new Error("Storage unavailable");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    const first = render(<SoundToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Demo sound" }));
    first.unmount();
    render(<SoundToggle />);
    expect(screen.getByRole("button", { name: "Demo sound" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("invalidates deferred cues on cross-tab mute without a mounted hook", async () => {
    stubStorage();
    setGridSoundEnabled(false);
    let finishResume: () => void = () => {
      throw new Error("Expected resume to be pending");
    };
    const pending = new Promise<void>((resolve) => {
      finishResume = resolve;
    });
    const makeOscillator = vi.fn(() => {
      throw new Error("Muted cue must not start");
    });
    const gain = { connect: vi.fn(), gain: { value: 0 } };
    const audio = {
      createGain: () => gain,
      createOscillator: makeOscillator,
      resume: () => pending,
      state: "suspended",
    };
    vi.stubGlobal("AudioContext", function MockAudioContext() {
      return audio;
    });
    setGridSoundEnabled(true);
    playGridSound("confirm");
    window.localStorage.setItem("thegridcn-sound-enabled", "off");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "thegridcn-sound-enabled",
        newValue: "off",
      })
    );
    expect(gain.gain.value).toBe(0);
    setGridSoundEnabled(true);
    audio.state = "running";
    finishResume();
    await pending;
    await Promise.resolve();
    expect(makeOscillator).not.toHaveBeenCalled();
    audio.state = "closed";
  });

  it("does not revert a newer mute when a queued enable event arrives", () => {
    stubStorage();
    setGridSoundEnabled(false);
    render(<SoundToggle />);
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "thegridcn-sound-enabled",
        newValue: "on",
      })
    );
    expect(window.localStorage.getItem("thegridcn-sound-enabled")).toBe("off");
    expect(screen.getByRole("button", { name: "Demo sound" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("does not create an audio context before the user opts in", () => {
    stubStorage();
    const create = vi.fn(function makeAudioContext() {
      throw new Error("Audio unavailable in this test");
    });
    vi.stubGlobal("AudioContext", create);
    render(<SoundToggle />);
    const toggle = screen.getByRole("button", { name: "Demo sound" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    playGridSound("confirm");
    expect(create).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(create).toHaveBeenCalledOnce();
    expect(window.localStorage.getItem("thegridcn-sound-enabled")).toBe("on");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    playGridSound("confirm");
    expect(create).toHaveBeenCalledOnce();
  });

  it("keeps the nav mute, gallery switch, and Sound Pad in sync", () => {
    render(
      <>
        <SoundToggle compact />
        <SoundToggle />
        <SoundPad cue="select" />
      </>
    );
    const nav = screen.getByRole("button", { name: "Site sound" });
    const gallery = screen.getByRole("button", { name: "Demo sound" });
    const pad = screen.getByRole("button", { name: "Play Select" });
    expect(pad).toBeDisabled();
    fireEvent.click(nav);
    expect(gallery).toHaveAttribute("aria-pressed", "true");
    expect(pad).toBeEnabled();
    fireEvent.click(pad);
    expect(pad).toHaveAttribute("data-playing", "true");
    fireEvent.click(gallery);
    expect(nav).toHaveAttribute("aria-pressed", "false");
    expect(pad).toBeDisabled();
    expect(pad).toHaveAttribute("data-playing", "false");
  });

  it("advances, resets focus, and completes a sequence while muted", () => {
    const create = vi.fn(function makeAudioContext() {
      throw new Error("Unexpected audio");
    });
    vi.stubGlobal("AudioContext", create);
    const onStep = vi.fn();
    render(
      <SoundSequence
        onStep={onStep}
        steps={[
          { action: "Boot relay", cue: "boot", id: "boot", label: "Startup" },
          {
            action: "Lock signal",
            cue: "confirm",
            id: "lock",
            label: "Confirm",
          },
        ]}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Boot relay" }));
    expect(screen.getByRole("status")).toHaveTextContent("Step 2 of 2");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Boot relay" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Boot relay" }));
    fireEvent.click(screen.getByRole("button", { name: "Lock signal" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sequence complete.");
    expect(onStep).toHaveBeenCalledTimes(3);
    expect(create).not.toHaveBeenCalled();
  });
});
