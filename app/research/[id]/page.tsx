"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getJob, streamProgress } from "@/lib/api";
import type { Job, ProgressEvent } from "@/lib/api";
import AgentProgress from "@/components/AgentProgress";
import ReportTabs from "@/components/ReportTabs";
import ChatPanel from "@/components/ChatPanel";

export default function ResearchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [messages, setMessages] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    async function init() {
      try {
        const jobData = await getJob(id);
        setJob(jobData);

        // Zaten tamamlanmışsa stream'e gerek yok
        if (jobData.status === "completed") {
          setCurrentStep(4);
          return;
        }

        cleanup = streamProgress(
          id,
          (event: ProgressEvent) => {
            setMessages((prev) => [...prev, event.message]);
            if (event.event === "agent_start") setCurrentStep(event.step);
            if (event.event === "agent_done")  setCurrentStep(event.step + 0.5);
          },
          async () => {
            // Tamamlandı — sonuçları çek
            const updated = await getJob(id);
            setJob(updated);
            setCurrentStep(4);
          },
          (msg) => setError(msg),
        );
      } catch {
        setError("Job bulunamadı.");
      }
    }

    init();
    return () => cleanup?.();
  }, [id]);

  const isDone = currentStep >= 4;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Başlık */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.push("/")}
            className="text-xs mb-2 hover:opacity-80 transition-opacity"
            style={{ color: "var(--muted)" }}
          >
            ← Yeni araştırma
          </button>
          <h2 className="text-xl font-semibold text-white leading-snug max-w-2xl">
            {job?.topic ?? "Yükleniyor..."}
          </h2>
        </div>
        <span
          className="shrink-0 text-xs px-3 py-1.5 rounded-full font-medium"
          style={{
            background: isDone ? "#1a4a1a" : "var(--surface)",
            color: isDone ? "#4ade80" : "var(--muted)",
            border: `1px solid ${isDone ? "#2a6a2a" : "var(--border)"}`,
          }}
        >
          {isDone ? "Tamamlandı" : "Çalışıyor..."}
        </span>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl text-sm text-red-400" style={{ background: "#2a1a1a", border: "1px solid #5a2a2a" }}>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* Sol: Agent ilerlemesi */}
        <div>
          <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--muted)" }}>
            Agent Durumu
          </p>
          <AgentProgress currentStep={Math.floor(currentStep)} messages={messages} />
        </div>

        {/* Sağ: Raporlar + Chat */}
        <div className="space-y-6">
          {isDone && job?.result ? (
            <>
              <div>
                <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--muted)" }}>
                  Araştırma Raporları
                </p>
                <ReportTabs result={job.result} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--muted)" }}>
                  Araştırmayla Konuş
                </p>
                <ChatPanel jobId={id} />
              </div>
            </>
          ) : (
            <div
              className="rounded-xl flex items-center justify-center"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                minHeight: "400px",
              }}
            >
              <div className="text-center space-y-3">
                <div
                  className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto"
                  style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
                />
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Agentlar çalışıyor, raporlar hazırlanıyor...
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
