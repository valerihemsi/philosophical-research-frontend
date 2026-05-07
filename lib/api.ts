const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface ProgressEvent {
  job_id: string;
  event: "agent_start" | "agent_done" | "crew_done" | "error";
  agent?: string;
  message: string;
  step: number;
  total_steps: number;
}

export interface ResearchResult {
  research_report: string;
  bias_analysis: string;
  integral_synthesis: string;
}

export interface Job {
  id: string;
  topic: string;
  status: "pending" | "running" | "completed" | "failed";
  result?: ResearchResult;
  error?: string;
}

export async function startResearch(topic: string): Promise<{ job_id: string }> {
  const res = await fetch(`${BASE}/research`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getJob(jobId: string): Promise<Job> {
  const res = await fetch(`${BASE}/research/${jobId}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function streamProgress(
  jobId: string,
  onEvent: (e: ProgressEvent) => void,
  onDone: () => void,
  onError: (msg: string) => void
): () => void {
  const es = new EventSource(`${BASE}/research/${jobId}/stream`);

  es.onmessage = (e) => {
    const data: ProgressEvent = JSON.parse(e.data);
    if (data.event === "crew_done") {
      onDone();
      es.close();
    } else if (data.event === "error") {
      onError(data.message);
      es.close();
    } else {
      onEvent(data);
    }
  };

  es.onerror = () => {
    onError("Sunucu bağlantısı kesildi.");
    es.close();
  };

  return () => es.close();
}

export async function sendChatMessage(
  jobId: string,
  message: string,
  onChunk: (text: string) => void,
  onDone: () => void,
): Promise<void> {
  const res = await fetch(`${BASE}/research/${jobId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error(await res.text());

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    for (const line of chunk.split("\n")) {
      if (line.startsWith("data: ")) {
        const text = line.slice(6);
        if (text === "[DONE]") { onDone(); return; }
        onChunk(text);
      }
    }
  }
  onDone();
}
