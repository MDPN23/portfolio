"use client";

import { useEffect, useId, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

interface MermaidDiagramProps {
  chart: string;
}

let mermaidInitialized = false;

function detectDiagramLabel(chart: string): string {
  const firstLine = chart.trim().split("\n")[0]?.toLowerCase() ?? "";
  if (firstLine.startsWith("sequencediagram")) return "Sequence Diagram";
  if (firstLine.startsWith("erdiagram")) return "Entity-Relationship Diagram";
  if (firstLine.startsWith("statediagram")) return "State Diagram";
  if (firstLine.startsWith("classdiagram")) return "Class Diagram";
  if (firstLine.startsWith("flowchart") || firstLine.startsWith("graph")) {
    return "Architecture Flowchart";
  }
  return "System Diagram";
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const reactId = useId();
  const safeId = `mermaid-${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const label = detectDiagramLabel(chart);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;

        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "base",
            fontFamily: "var(--font-sans), Inter, system-ui, sans-serif",
            flowchart: {
              useMaxWidth: false,
              curve: "basis",
              padding: 16,
            },
            sequence: {
              useMaxWidth: false,
              diagramMarginX: 24,
              diagramMarginY: 16,
              actorMargin: 56,
              messageMargin: 36,
              boxMargin: 12,
              mirrorActors: false,
            },
            er: {
              useMaxWidth: false,
              layoutDirection: "TB",
            },
            themeVariables: {
              primaryColor: "#F8FAFC",
              primaryTextColor: "#0F172A",
              primaryBorderColor: "#2563EB",
              lineColor: "#64748B",
              secondaryColor: "#EFF6FF",
              tertiaryColor: "#F1F5F9",
              mainBkg: "#FFFFFF",
              nodeBorder: "#CBD5E1",
              clusterBkg: "#F8FAFC",
              clusterBorder: "#CBD5E1",
              titleColor: "#0F172A",
              edgeLabelBackground: "#FFFFFF",
              actorBkg: "#F8FAFC",
              actorBorder: "#2563EB",
              actorTextColor: "#0F172A",
              signalColor: "#334155",
              signalTextColor: "#0F172A",
              labelBoxBkgColor: "#EFF6FF",
              labelBoxBorderColor: "#2563EB",
              labelTextColor: "#0F172A",
              noteBkgColor: "#FEFCE8",
              noteBorderColor: "#EAB308",
              noteTextColor: "#0F172A",
              fontSize: "13px",
            },
          });
          mermaidInitialized = true;
        }

        const uniqueRenderId = `${safeId}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(
          uniqueRenderId,
          chart.trim()
        );

        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to render diagram."
          );
        }
      }
    }

    renderChart();

    return () => {
      cancelled = true;
    };
  }, [chart, safeId]);

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  const zoomIn = () => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))));
  const resetZoom = () => setZoom(1);

  if (error) {
    return (
      <div className="my-8 border border-[#E2E8F0] rounded-md overflow-hidden bg-[#F8FAFC]">
        <div className="px-4 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#FFFFFF]">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#DC2626]">
            Diagram Render Fallback · {label}
          </span>
        </div>
        <pre className="p-4 text-xs font-mono text-[#334155] overflow-x-auto leading-relaxed">
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  return (
    <>
      <figure className="my-8 border border-[#E2E8F0] rounded-md overflow-hidden bg-[#FFFFFF]">
        {/* Toolbar */}
        <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full bg-[#2563EB]"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0F172A]">
              {label}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={zoomOut}
              className="inline-flex items-center justify-center w-7 h-7 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1] transition-colors cursor-pointer"
              aria-label="Zoom out diagram"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              className="inline-flex items-center justify-center px-2 h-7 rounded border border-[#E2E8F0] bg-[#FFFFFF] font-mono text-[11px] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1] transition-colors tabular-nums cursor-pointer"
              aria-label="Reset diagram zoom"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              className="inline-flex items-center justify-center w-7 h-7 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1] transition-colors cursor-pointer"
              aria-label="Zoom in diagram"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="ml-1 inline-flex items-center gap-1.5 px-2.5 h-7 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[11px] font-medium text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer"
              aria-label="Expand diagram fullscreen"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          </div>
        </div>

        {/* Interactive Scrollable Canvas */}
        <div className="p-5 sm:p-6 overflow-x-auto bg-[#FFFFFF] studio-dot-grid/40">
          {!svg ? (
            <div className="h-44 flex items-center justify-center font-mono text-xs text-[#64748B]">
              Rendering {label.toLowerCase()}...
            </div>
          ) : (
            <div
              className="inline-block min-w-full origin-top-left transition-transform duration-150 [&_svg]:max-w-none [&_svg]:mx-auto [&_svg]:h-auto"
              style={{
                transform: zoom === 1 ? undefined : `scale(${zoom})`,
              }}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          )}
        </div>
      </figure>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen ${label}`}
          className="fixed inset-0 z-[100] bg-[#0F172A]/80 backdrop-blur-xs flex flex-col p-3 sm:p-6"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="flex-1 flex flex-col bg-[#FFFFFF] border border-[#E2E8F0] rounded-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-[#2563EB]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#0F172A]">
                  {label} — Fullscreen Inspector
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={zoomOut}
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  className="inline-flex items-center gap-1 px-2.5 h-8 rounded border border-[#E2E8F0] bg-[#FFFFFF] font-mono text-xs text-[#475569] hover:text-[#0F172A] tabular-nums cursor-pointer"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{Math.round(zoom * 100)}%</span>
                </button>
                <button
                  type="button"
                  onClick={zoomIn}
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="ml-2 inline-flex items-center gap-1.5 px-3 h-8 rounded bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold cursor-pointer"
                  aria-label="Close fullscreen diagram"
                >
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Close (Esc)</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 sm:p-10 bg-[#FFFFFF]">
              <div
                className="inline-block min-w-full origin-top-left transition-transform duration-150 [&_svg]:max-w-none [&_svg]:mx-auto [&_svg]:h-auto"
                style={{
                  transform: zoom === 1 ? undefined : `scale(${zoom})`,
                }}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
