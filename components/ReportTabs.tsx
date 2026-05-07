"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import type { ResearchResult } from "@/lib/api";

const TABS = [
  { key: "research_report",   label: "Araştırma",          icon: "📖" },
  { key: "bias_analysis",     label: "Bias Analizi",        icon: "⚖️" },
  { key: "integral_synthesis",label: "Entegral Sentez",     icon: "🔷" },
] as const;

export default function ReportTabs({ result }: { result: ResearchResult }) {
  const [active, setActive] = useState<keyof ResearchResult>("research_report");

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div
        className="flex gap-1 p-1 rounded-xl mb-4"
        style={{ background: "var(--surface)" }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all"
            style={{
              background: active === tab.key ? "var(--accent)" : "transparent",
              color: active === tab.key ? "#fff" : "var(--muted)",
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* İçerik */}
      <div
        className="flex-1 overflow-y-auto rounded-xl p-6 prose"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          maxHeight: "calc(100vh - 280px)",
        }}
      >
        <ReactMarkdown>{result[active] || "_İçerik henüz hazır değil._"}</ReactMarkdown>
      </div>
    </div>
  );
}
