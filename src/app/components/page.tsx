"use client";

import { List, Settings, X } from "lucide-react";
import dynamic from "next/dynamic";
import * as React from "react";
import {
  Customizer,
  ItemExplorer,
  Preview,
} from "@/components/components-page";
import { TronHeader } from "@/components/layout";
import { type ComponentItem, getComponentById } from "@/lib/component-data";
import { cn } from "@/lib/utils";

// Dynamic import for Three.js (client-side only)
const Grid3D = dynamic(
  () => import("@/components/thegridcn/grid").then((mod) => mod.Grid3D),
  { ssr: false }
);

export default function ComponentsPage() {
  const [selectedComponentId, setSelectedComponentId] = React.useState<
    string | null
  >(null);
  const [explorerOpen, setExplorerOpen] = React.useState(false);
  const [customizerOpen, setCustomizerOpen] = React.useState(false);

  // Get component from URL hash or default
  React.useEffect(() => {
    function syncHash() {
      const hash = window.location.hash.slice(1);
      if (hash) {
        const component = getComponentById(hash);
        if (component) {
          setSelectedComponentId(component.id);
        }
      } else {
        // Default to data-card component
        const dataCard = getComponentById("data-card");
        if (dataCard) {
          setSelectedComponentId(dataCard.id);
          window.history.replaceState(null, "", `#${dataCard.id}`);
        }
      }
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  // Close panels when selecting a component
  const handleItemSelect = (item: ComponentItem) => {
    setSelectedComponentId(item.id);
    window.history.replaceState(null, "", `#${item.id}`);
    setExplorerOpen(false);
  };

  // Prevent scroll when panels are open
  React.useEffect(() => {
    if (explorerOpen || customizerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [explorerOpen, customizerOpen]);

  const selectedComponent = selectedComponentId
    ? (getComponentById(selectedComponentId) ?? null)
    : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-background xl:[@media(min-height:640px)]:h-dvh xl:[@media(min-height:640px)]:min-h-0">
      {/* 3D Background */}
      <div className="fixed inset-0 z-0">
        <Grid3D
          className="h-full w-full"
          enableParticles
          enableBeams={false}
          cameraAnimation={false}
        />
      </div>

      {/* Header */}
      <TronHeader />

      {/* Mobile floating buttons */}
      <div className="fixed right-4 bottom-6 left-4 z-40 flex items-center justify-between xl:hidden">
        {/* Explorer button */}
        <button
          type="button"
          onClick={() => setExplorerOpen(true)}
          className="flex items-center gap-2 rounded border border-primary/50 bg-background/90 px-4 py-3 font-mono text-primary text-xs tracking-wider shadow-lg shadow-primary/20 backdrop-blur-sm transition-all hover:bg-primary/10"
        >
          <List className="h-4 w-4" />
          <span>COMPONENTS</span>
        </button>

        {/* Customizer button */}
        <button
          type="button"
          onClick={() => setCustomizerOpen(true)}
          className="flex items-center gap-2 rounded border border-primary/50 bg-background/90 px-4 py-3 font-mono text-primary text-xs tracking-wider shadow-lg shadow-primary/20 backdrop-blur-sm transition-all hover:bg-primary/10"
        >
          <Settings className="h-4 w-4" />
          <span>THEME</span>
        </button>
      </div>

      {/* Mobile Explorer Panel Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-opacity xl:hidden",
          explorerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setExplorerOpen(false)}
      />

      {/* Mobile Explorer Panel */}
      <div
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-72 transform border-primary/30 border-r bg-panel transition-transform duration-300 ease-in-out xl:hidden",
          explorerOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* CRT scanline effect */}
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-[0.03]" />
        {/* Panel Header - Tron terminal style */}
        <div className="relative flex h-14 items-center justify-between border-primary/20 border-b px-4">
          {/* Top accent line */}
          <div className="absolute top-0 right-8 left-0 h-px bg-gradient-to-r from-primary/60 via-primary/30 to-transparent" />

          <span className="font-mono text-[11px] text-foreground tracking-[0.2em]">
            REGISTRY: <span className="text-foreground/70">01.IDX</span>
          </span>

          <button
            type="button"
            onClick={() => setExplorerOpen(false)}
            className="flex items-center justify-center text-foreground/50 transition-colors hover:text-primary"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Explorer Content - use the same content as ItemExplorer */}
        <div className="relative h-[calc(100%-3.5rem)] overflow-y-auto">
          <ItemExplorer
            currentItemId={selectedComponentId || undefined}
            onItemSelect={handleItemSelect}
            isMobile
          />
        </div>
      </div>

      {/* Mobile Customizer Panel Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-opacity xl:hidden",
          customizerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setCustomizerOpen(false)}
      />

      {/* Mobile Customizer Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-72 transform border-primary/30 border-l bg-panel transition-transform duration-300 ease-in-out xl:hidden",
          customizerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* CRT scanline effect */}
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-[0.03]" />
        {/* Panel Header - Tron terminal style */}
        <div className="relative flex h-14 items-center justify-between border-primary/20 border-b px-4">
          {/* Top accent line */}
          <div className="absolute top-0 right-8 left-0 h-px bg-gradient-to-r from-primary/60 via-primary/30 to-transparent" />

          <span className="font-mono text-[11px] text-foreground tracking-[0.2em]">
            CONFIG: <span className="text-foreground/70">02.SYS</span>
          </span>

          <button
            type="button"
            onClick={() => setCustomizerOpen(false)}
            className="flex items-center justify-center text-foreground/50 transition-colors hover:text-primary"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Customizer Content */}
        <div className="relative h-[calc(100%-3.5rem)] overflow-y-auto">
          <Customizer isMobile />
        </div>
      </div>

      <div className="relative z-10 flex items-start xl:[@media(min-height:640px)]:min-h-0 xl:[@media(min-height:640px)]:flex-1">
        <aside
          aria-label="Component explorer"
          className="sticky top-[calc(4rem+1px)] hidden h-[calc(100dvh-4rem-1px)] shrink-0 xl:block xl:[@media(min-height:640px)]:h-auto xl:[@media(min-height:640px)]:self-stretch"
        >
          <ItemExplorer
            currentItemId={selectedComponentId || undefined}
            onItemSelect={handleItemSelect}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col xl:min-h-0 xl:self-stretch">
          <main className="flex h-[calc(100dvh-88px)] min-h-96 flex-col overflow-hidden p-4 md:p-6 xl:[@media(min-height:640px)]:h-auto xl:[@media(min-height:640px)]:min-h-0 xl:[@media(min-height:640px)]:flex-1">
            <h1 className="sr-only">
              Tron-Inspired UI Components for shadcn/ui
            </h1>
            <Preview component={selectedComponent} />
          </main>

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 border-primary/15 border-t bg-panel/80 px-3 pt-2 pb-20 font-mono text-foreground/70 text-xs xl:py-2">
            <span>The Gridcn · {new Date().getFullYear()}</span>
            <span className="text-primary/80">End of line</span>
          </footer>
        </div>

        <aside
          aria-label="Theme customizer"
          className="sticky top-[calc(4rem+1px)] hidden h-[calc(100dvh-4rem-1px)] shrink-0 xl:block xl:[@media(min-height:640px)]:h-auto xl:[@media(min-height:640px)]:self-stretch"
        >
          <Customizer />
        </aside>
      </div>
    </div>
  );
}
