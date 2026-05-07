"use client";

export type AgentState = "idle" | "running" | "done";

interface Agent {
  key: string;
  label: string;
  desc: string;
  step: number;
}

const AGENTS: Agent[] = [
  { key: "researcher",  label: "Araştırmacı",       desc: "Felsefi & sosyolojik perspektiften araştırır", step: 1 },
  { key: "spectator",   label: "Tarafsız Gözlemci", desc: "Adam Smith yöntemiyle biasları tespit eder",   step: 2 },
  { key: "synthesizer", label: "Entegral Sentezci",  desc: "Wilber'ın 4 Kadranıyla sentezler",            step: 3 },
];

interface Props {
  currentStep: number;
  messages: string[];
}

export default function AgentProgress({ currentStep, messages }: Props) {
  function stateOf(step: number): AgentState {
    if (currentStep > step) return "done";
    if (currentStep === step) return "running";
    return "idle";
  }

  return (
    <div className="space-y-3">
      {AGENTS.map((agent) => {
        const state = stateOf(agent.step);
        return (
          <div
            key={agent.key}
            className="rounded-xl p-4 flex items-start gap-4 transition-all duration-500"
            style={{
              background: state === "idle" ? "var(--surface)" : "var(--bg)",
              border: `1px solid ${
                state === "running" ? "var(--accent)" :
                state === "done"    ? "#2a5a2a" :
                "var(--border)"
              }`,
              opacity: state === "idle" ? 0.5 : 1,
            }}
          >
            {/* İkon */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold"
              style={{
                background:
                  state === "done"    ? "#1a4a1a" :
                  state === "running" ? "var(--accent)" :
                  "var(--border)",
                color:
                  state === "done"    ? "#4ade80" :
                  state === "running" ? "#fff" :
                  "var(--muted)",
              }}
            >
              {state === "done" ? "✓" : agent.step}
            </div>

            {/* İçerik */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold" style={{ color: state === "idle" ? "var(--muted)" : "var(--text)" }}>
                  {agent.label}
                </span>
                {state === "running" && (
                  <span className="text-xs px-2 py-0.5 rounded-full animate-pulse" style={{ background: "var(--accent)", color: "#fff" }}>
                    çalışıyor
                  </span>
                )}
                {state === "done" && (
                  <span className="text-xs" style={{ color: "#4ade80" }}>tamamlandı</span>
                )}
              </div>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{agent.desc}</p>
            </div>
          </div>
        );
      })}

      {/* Log mesajları */}
      {messages.length > 0 && (
        <div
          className="rounded-xl p-3 mt-4 space-y-1 max-h-40 overflow-y-auto"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          {messages.map((msg, i) => (
            <p key={i} className="text-xs" style={{ color: "var(--muted)" }}>
              <span style={{ color: "var(--accent)" }}>›</span> {msg}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
