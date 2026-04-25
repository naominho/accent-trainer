"use client";

import { useEffect, useRef, useState } from "react";
import { VOICES, type VoiceConfig } from "@/lib/voices";
import { SAMPLE_TEXTS } from "@/lib/samples";

type Status = "idle" | "loading" | "ready" | "error";

type RowState = {
  status: Status;
  url?: string;
  error?: string;
};

const DEFAULT_TEXT = SAMPLE_TEXTS[0].text;

export default function Page() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [gender, setGender] = useState<"female" | "male">("female");
  const [rows, setRows] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(VOICES.map((v) => [v.id, { status: "idle" }])),
  );
  const [busy, setBusy] = useState(false);
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  useEffect(() => {
    return () => {
      for (const r of Object.values(rows)) {
        if (r.url) URL.revokeObjectURL(r.url);
      }
    };
  }, [rows]);

  function pickVoice(v: VoiceConfig): string {
    if (gender === "male" && v.voiceMale) return v.voiceMale;
    return v.voice;
  }

  async function synthOne(v: VoiceConfig, currentText: string) {
    const voiceName = pickVoice(v);
    setRows((prev) => ({ ...prev, [v.id]: { status: "loading" } }));
    try {
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: currentText, voice: voiceName }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`HTTP ${res.status}: ${msg.slice(0, 80)}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setRows((prev) => {
        const old = prev[v.id]?.url;
        if (old) URL.revokeObjectURL(old);
        return { ...prev, [v.id]: { status: "ready", url } };
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown error";
      setRows((prev) => ({ ...prev, [v.id]: { status: "error", error: message } }));
    }
  }

  function pauseAll() {
    for (const a of audioElsRef.current.values()) {
      a.pause();
    }
  }

  async function generateAll() {
    const t = text.trim();
    if (!t) return;
    setBusy(true);
    pauseAll();
    setRows(Object.fromEntries(VOICES.map((v) => [v.id, { status: "loading" }])));
    await Promise.all(VOICES.map((v) => synthOne(v, t)));
    setBusy(false);
  }

  function playOnly(id: string) {
    for (const [k, a] of audioElsRef.current.entries()) {
      if (k !== id) a.pause();
    }
    const target = audioElsRef.current.get(id);
    if (target) {
      target.currentTime = 0;
      void target.play();
    }
  }

  const native = VOICES.filter((v) => v.category === "native");
  const l2 = VOICES.filter((v) => v.category === "L2");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">
          🌍 英語アクセント聞き比べ
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          同じ英文を14ヶ国の英語アクセントで聞き比べて、訛りを練習できます。
        </p>
      </header>

      <section className="mb-6">
        <label className="mb-2 block text-sm font-medium">
          英文を入力 <span className="text-gray-400">(最大500文字)</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={500}
          className="w-full rounded-md border border-gray-300 bg-white p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900"
          placeholder="Hello, I would like to order a coffee."
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            onChange={(e) => {
              const s = SAMPLE_TEXTS.find((x) => x.id === e.target.value);
              if (s) setText(s.text);
            }}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            defaultValue=""
          >
            <option value="" disabled>
              🎲 サンプル文を選ぶ
            </option>
            {SAMPLE_TEXTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <div className="flex overflow-hidden rounded-md border border-gray-300 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setGender("female")}
              className={`px-3 py-2 text-sm ${
                gender === "female"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 dark:bg-gray-900 dark:text-gray-300"
              }`}
            >
              ♀ 女性
            </button>
            <button
              type="button"
              onClick={() => setGender("male")}
              className={`px-3 py-2 text-sm ${
                gender === "male"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 dark:bg-gray-900 dark:text-gray-300"
              }`}
            >
              ♂ 男性
            </button>
          </div>

          <button
            type="button"
            onClick={generateAll}
            disabled={busy || !text.trim()}
            className="ml-auto rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {busy ? "生成中..." : "🎤 全アクセントで生成"}
          </button>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          ── ネイティブ英語 ({native.length}) ──
        </h2>
        <div className="space-y-2">
          {native.map((v) => (
            <Row
              key={v.id}
              voice={v}
              state={rows[v.id]}
              audioRef={audioElsRef}
              onPlay={() => playOnly(v.id)}
            />
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          ── L2訛り ({l2.length}) ──
        </h2>
        <p className="mb-3 text-xs text-gray-500">
          英語以外のvoiceに英文を直接読ませて訛りを再現します。
        </p>
        <div className="space-y-2">
          {l2.map((v) => (
            <Row
              key={v.id}
              voice={v}
              state={rows[v.id]}
              audioRef={audioElsRef}
              onPlay={() => playOnly(v.id)}
            />
          ))}
        </div>
      </section>

      <footer className="mt-12 border-t border-gray-200 pt-4 text-xs text-gray-500 dark:border-gray-800">
        Powered by Microsoft Edge Read Aloud (msedge-tts) · 完全無料 · No data
        stored
      </footer>
    </main>
  );
}

function Row({
  voice,
  state,
  audioRef,
  onPlay,
}: {
  voice: VoiceConfig;
  state: RowState | undefined;
  audioRef: React.RefObject<Map<string, HTMLAudioElement>>;
  onPlay: () => void;
}) {
  const status = state?.status ?? "idle";
  return (
    <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950">
      <span className="text-2xl">{voice.flag}</span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{voice.label}</div>
        <div className="truncate font-mono text-xs text-gray-500">
          {voice.voice}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {status === "idle" && (
          <span className="text-xs text-gray-400">未生成</span>
        )}
        {status === "loading" && (
          <span className="inline-flex items-center gap-1 text-xs text-blue-600">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-blue-600" />
            生成中
          </span>
        )}
        {status === "error" && (
          <span
            className="text-xs text-red-600"
            title={state?.error ?? ""}
          >
            エラー
          </span>
        )}
        {status === "ready" && state?.url && (
          <>
            <button
              type="button"
              onClick={onPlay}
              className="rounded-md bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
              aria-label={`${voice.label} を再生`}
            >
              ▶
            </button>
            <audio
              ref={(el) => {
                if (el) audioRef.current.set(voice.id, el);
                else audioRef.current.delete(voice.id);
              }}
              src={state.url}
              controls
              preload="metadata"
              className="h-8 w-48 sm:w-64"
            />
          </>
        )}
      </div>
    </div>
  );
}
