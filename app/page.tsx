"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startResearch } from "@/lib/api";

const EXAMPLES = [
  "Matematiğin keşfedilip keşfedilmediği mi yoksa icat mı edildiği",
  "Bilinç bilimsel olarak açıklanabilir mi?",
  "Özgür irade deterministik bir evrende mümkün müdür?",
  "Dil düşünceyi mi şekillendirir, düşünce dili mi?",
];

export default function HomePage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { job_id } = await startResearch(topic.trim());
      router.push(`/research/${job_id}`);
    } catch (err) {
      setError("Araştırma başlatılamadı. Backend çalışıyor mu?");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-2xl space-y-10">

        {/* Başlık */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-white">
            Felsefi Araştırma
          </h1>
          <p className="text-base" style={{ color: "var(--muted)" }}>
            Bir konu gir — 3 agent araştırsın, sorgulasın, sentezlesin.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={4}
            placeholder="Araştırmak istediğin felsefi soruyu yaz..."
            className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            disabled={loading}
          />

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            {loading ? "Başlatılıyor..." : "Araştırmayı Başlat →"}
          </button>
        </form>

        {/* Örnek konular */}
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
            Örnek konular
          </p>
          <div className="flex flex-col gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setTopic(ex)}
                className="text-left text-sm px-4 py-2.5 rounded-lg transition-all"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  color: "var(--muted)",
                }}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* 3 agent açıklaması */}
        <div
          className="rounded-xl p-5 grid grid-cols-3 gap-4 text-center text-xs"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          {[
            { label: "Araştırmacı", desc: "Felsefi & sosyolojik perspektiften derinlemesine araştırır" },
            { label: "Tarafsız Gözlemci", desc: "Adam Smith yöntemiyle araştırmadaki biasları tespit eder" },
            { label: "Entegral Sentezci", desc: "Wilber'ın 4 Kadranıyla bütünsel sentez üretir" },
          ].map((a) => (
            <div key={a.label} className="space-y-1.5">
              <div
                className="inline-block px-2 py-1 rounded text-xs font-medium"
                style={{ background: "var(--accent-dim, #3d3480)", color: "var(--accent)" }}
              >
                {a.label}
              </div>
              <p style={{ color: "var(--muted)" }}>{a.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
