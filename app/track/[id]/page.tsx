"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Fretboard from "@/components/Fretboard";
import { getTrack } from "@/data/tracks";
import {
  buildFretboard,
  preferFlats,
  scaleLabel,
  transposeChordSymbol,
} from "@/lib/theory";
import {
  playBacking,
  preloadAudio,
  setBpm,
  stopAudio,
} from "@/lib/audio";

const LEGEND: { cls: string; color: string; label: string }[] = [
  { cls: "root", color: "#ef4444", label: "ルート" },
  { cls: "third", color: "#d4af37", label: "3度" },
  { cls: "fifth", color: "#3b82f6", label: "5度" },
  { cls: "seventh", color: "#22c55e", label: "7度" },
  { cls: "other", color: "#d1d5db", label: "その他" },
];

function baseRootOf(key: string): string {
  const m = key.match(/^[A-G][#b]?/);
  return m ? m[0] : "C";
}

export default function TrackDetailPage() {
  const params = useParams<{ id: string }>();
  const track = getTrack(params.id);

  const [scaleIdx, setScaleIdx] = useState(0);
  const [display, setDisplay] = useState<"degree" | "note">("degree");
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [tempoPct, setTempoPct] = useState(100);
  const [transpose, setTranspose] = useState(0);
  const [loop, setLoop] = useState(true);

  // 最新値を play() から参照するための ref
  const transposeRef = useRef(transpose);
  const loopRef = useRef(loop);
  transposeRef.current = transpose;
  loopRef.current = loop;

  const effBpm = track ? Math.round((track.bpm * tempoPct) / 100) : 100;
  const bpmRef = useRef(effBpm);
  bpmRef.current = effBpm;

  useEffect(() => {
    preloadAudio();
    return () => {
      void stopAudio();
    };
  }, []);

  const play = useCallback(() => {
    if (!track) return;
    void playBacking(track.chords, bpmRef.current, {
      transpose: transposeRef.current,
      loop: loopRef.current,
      onStep: (i) => setStep(i),
      onEnd: () => {
        setPlaying(false);
        setStep(-1);
      },
    });
    setPlaying(true);
  }, [track]);

  const stop = useCallback(() => {
    void stopAudio();
    setPlaying(false);
    setStep(-1);
  }, []);

  const toggle = useCallback(() => {
    if (playing) stop();
    else play();
  }, [playing, play, stop]);

  // テンポはライブ更新。再生中ならその場で反映。
  function onTempo(pct: number) {
    setTempoPct(pct);
    if (playing) void setBpm(track ? Math.round((track.bpm * pct) / 100) : 100);
  }
  // キー変更・ループは再スケジュールが必要なので再生中なら作り直す。
  function onTranspose(semi: number) {
    setTranspose(semi);
    if (playing) {
      transposeRef.current = semi;
      play();
    }
  }
  function onLoop(v: boolean) {
    setLoop(v);
    if (playing) {
      loopRef.current = v;
      play();
    }
  }

  const flat = track ? preferFlats(baseRootOf(track.key)) : false;
  const scale = track?.scales[scaleIdx];
  const fretboard = useMemo(
    () => (scale ? buildFretboard(scale.root, scale.type, 15) : []),
    [scale],
  );

  if (!track) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-20 text-center">
        <p className="text-neutral-400">トラックが見つかりませんでした。</p>
        <Link href="/" className="mt-4 inline-block text-gold hover:underline">
          ← 一覧へ戻る
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-6 sm:px-5 sm:pt-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-neutral-400 transition hover:text-gold"
      >
        ← 一覧
      </Link>

      {/* ヘッダー */}
      <header className="mt-4">
        <h1 className="text-2xl font-extrabold text-gold-gradient sm:text-3xl">
          {track.title}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">{track.artist}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-md bg-gold/10 px-2 py-0.5 text-xs font-semibold text-gold">
            Key: {track.key}
          </span>
          <span className="rounded-md bg-neutral-700/30 px-2 py-0.5 text-xs font-medium text-neutral-300">
            ♩ = {track.bpm}
          </span>
          <span className="rounded-md bg-neutral-700/30 px-2 py-0.5 text-xs font-medium text-neutral-300">
            {track.genre}
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">{track.blurb}</p>
      </header>

      {/* プレイヤー */}
      <section className="mt-6 rounded-2xl border border-ink-border bg-ink-card/80 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <button
            onClick={toggle}
            aria-label={playing ? "停止" : "再生"}
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl transition ${
              playing
                ? "bg-gold text-black shadow-lg shadow-gold/30"
                : "bg-gold/90 text-black hover:bg-gold"
            }`}
          >
            {playing ? "■" : "▶"}
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-200">
              バッキングトラック
            </p>
            <p className="text-xs text-neutral-500">
              ドラム・コードパッド・ピアノ（ベースなし — あなたが弾く）
            </p>
            <p className="mt-1 text-xs text-gold">
              再生テンポ ♩ = {effBpm}
              {transpose !== 0 && (
                <span className="ml-2 text-neutral-400">
                  キー {transpose > 0 ? "+" : ""}
                  {transpose}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* スライダー群 */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="flex justify-between text-xs text-neutral-400">
              <span>テンポ</span>
              <span className="font-semibold text-neutral-200">{tempoPct}%</span>
            </span>
            <input
              type="range"
              min={50}
              max={150}
              step={5}
              value={tempoPct}
              onChange={(e) => onTempo(Number(e.target.value))}
              className="mt-1 w-full accent-gold"
            />
          </label>

          <label className="block">
            <span className="flex justify-between text-xs text-neutral-400">
              <span>キー（移調）</span>
              <span className="font-semibold text-neutral-200">
                {transpose > 0 ? "+" : ""}
                {transpose} 半音
              </span>
            </span>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={transpose}
              onChange={(e) => onTranspose(Number(e.target.value))}
              className="mt-1 w-full accent-gold"
            />
          </label>
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-neutral-300">
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => onLoop(e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          ループ再生
        </label>
      </section>

      {/* おすすめスケール */}
      <section className="mt-6">
        <h2 className="mb-2 text-sm font-bold text-neutral-300">おすすめスケール</h2>
        <div className="flex flex-wrap gap-2">
          {track.scales.map((s, i) => (
            <button
              key={`${s.root}-${s.type}`}
              onClick={() => setScaleIdx(i)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                i === scaleIdx
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-ink-border bg-ink-card text-neutral-400 hover:border-gold/40 hover:text-neutral-200"
              }`}
            >
              {scaleLabel(s)}
            </button>
          ))}
        </div>
      </section>

      {/* フレットボード */}
      <section className="mt-5 rounded-2xl border border-ink-border bg-ink-card/80 p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-neutral-300">
            {scale ? scaleLabel(scale) : ""}
          </h2>
          {/* 度数 / 音名 切替 */}
          <div className="flex overflow-hidden rounded-lg border border-ink-border text-xs">
            {(["degree", "note"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setDisplay(m)}
                className={`px-3 py-1.5 font-semibold transition ${
                  display === m
                    ? "bg-gold text-black"
                    : "bg-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {m === "degree" ? "度数" : "音名"}
              </button>
            ))}
          </div>
        </div>

        <Fretboard fretboard={fretboard} display={display} maxFret={15} />

        {/* 凡例 */}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {LEGEND.map((l) => (
            <span key={l.cls} className="flex items-center gap-1.5 text-xs text-neutral-400">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: l.color }}
              />
              {l.label}
            </span>
          ))}
        </div>
      </section>

      {/* コード譜 */}
      <section className="mt-6">
        <h2 className="mb-2 text-sm font-bold text-neutral-300">コード進行</h2>
        <div className="flex flex-col gap-4">
          {(() => {
            let gi = -1; // グローバル小節 index
            return track.sections.map((sec) => (
              <div key={sec.name}>
                <div className="mb-1.5 text-xs font-bold text-gold">{sec.name}</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {sec.chords.map((c) => {
                    gi += 1;
                    const active = gi === step;
                    return (
                      <div
                        key={gi}
                        className={`rounded-lg border px-1 py-2 text-center transition ${
                          active
                            ? "border-gold bg-gold/15 animate-pulse-gold"
                            : "border-ink-border bg-ink-card/60"
                        }`}
                      >
                        <div
                          className={`text-sm font-bold sm:text-base ${
                            active ? "text-gold" : "text-neutral-100"
                          }`}
                        >
                          {transposeChordSymbol(c.chord, transpose, flat)}
                        </div>
                        <div className="mt-0.5 text-[10px] text-neutral-500">{c.roman}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ));
          })()}
        </div>
      </section>

      <footer className="mt-12 text-center text-xs text-neutral-600">
        4弦ベース（E-A-D-G）・Bass Lab
      </footer>
    </main>
  );
}
