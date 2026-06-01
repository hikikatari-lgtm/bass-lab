// Tone.js でコード進行を「バンドサウンド」として再生する（バッキングトラック）。
//
// ※ Bass Lab はベース版なので **ベース音は鳴らさない**（ユーザーが弾くため）。
//   パート構成: コードパッド / ドラム（キック・スネア・ハイハット）/ ピアノコンピング。
//
// SSR 対策: top-level の `import * as Tone` は避け、ブラウザでのみ動的 import する。
//
// iOS Safari 対策:
//  - AudioContext はユーザー操作（タッチ）の「中」で start/resume しないと起動しない。
//  - 楽器は preloadAudio() でタップ前に用意し、タップ時のハンドラでは
//    ensureAudio()（Tone.start/resume）を最初に実行する。

import { chordToPadNotes, chordToCompNotes } from "./theory";

type ToneModule = typeof import("tone");

let tonePromise: Promise<ToneModule> | null = null;

interface Band {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pad: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  kick: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  snare: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  snareBody: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  hihat: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  comp: any;
}
let band: Band | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let activeParts: any[] = [];

function loadTone(): Promise<ToneModule> | null {
  if (typeof window === "undefined") return null;
  if (!tonePromise) tonePromise = import("tone");
  return tonePromise;
}

function buildBand(Tone: ToneModule): Band {
  if (band) return band;

  // 1) コードパッド: PolySynth（三角波）。リバーブでふわっと、控えめ音量。
  const padReverb = new Tone.Reverb({ decay: 3, preDelay: 0.02, wet: 0.35 }).toDestination();
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.06, decay: 0.4, sustain: 0.7, release: 1.5 },
  }).connect(padReverb);
  pad.volume.value = -14;

  // 2) ドラム
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 6,
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.2 },
  }).toDestination();
  kick.volume.value = -5;

  const snare = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.18, sustain: 0 },
  }).toDestination();
  snare.volume.value = -13;
  const snareBody = new Tone.MembraneSynth({
    pitchDecay: 0.02,
    octaves: 4,
    envelope: { attack: 0.001, decay: 0.12, sustain: 0 },
  }).toDestination();
  snareBody.volume.value = -17;

  const hihatFilter = new Tone.Filter(7000, "highpass").toDestination();
  const hihat = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.03, sustain: 0 },
  }).connect(hihatFilter);
  hihat.volume.value = -22;

  // 3) ピアノコンピング: 三角波 + ローパスで軽いコード刻み。控えめ音量。
  const compFilter = new Tone.Filter(3000, "lowpass").toDestination();
  const comp = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.005, decay: 0.18, sustain: 0.0, release: 0.25 },
  }).connect(compFilter);
  comp.volume.value = -17;

  band = { pad, kick, snare, snareBody, hihat, comp };
  return band;
}

/** マウント時に呼ぶ。Tone モジュールと全楽器を先読みしておく。 */
export async function preloadAudio(): Promise<void> {
  const p = loadTone();
  if (!p) return;
  try {
    const Tone = await p;
    buildBand(Tone);
  } catch {
    /* 先読み失敗は無視 */
  }
}

/** AudioContext を開始/再開する。**必ずユーザー操作のハンドラ内で呼ぶこと。** */
export async function ensureAudio(): Promise<boolean> {
  const p = loadTone();
  if (!p) return false;
  const Tone = await p;
  await Tone.start();
  const ctx = Tone.getContext();
  if (ctx.state !== "running") {
    try {
      await ctx.resume();
    } catch {
      /* noop */
    }
  }
  buildBand(Tone);
  return ctx.state === "running" && !!band;
}

/** 再生中の全パートを止めて Transport をリセットする */
export async function stopAudio(): Promise<void> {
  const p = loadTone();
  if (!p) return;
  const Tone = await p;
  const transport = Tone.getTransport();
  transport.stop();
  transport.cancel(0);
  transport.loop = false;
  for (const part of activeParts) {
    try {
      part.dispose();
    } catch {
      /* noop */
    }
  }
  activeParts = [];
  if (band) {
    try {
      band.pad.releaseAll?.(Tone.now());
      band.comp.releaseAll?.(Tone.now());
    } catch {
      /* noop */
    }
  }
}

/** 再生中にテンポをライブ更新する */
export async function setBpm(bpm: number): Promise<void> {
  const p = loadTone();
  if (!p) return;
  const Tone = await p;
  Tone.getTransport().bpm.value = bpm;
}

export interface PlayOptions {
  /** 半音単位の移調（キー変更スライダー） */
  transpose?: number;
  /** ループ再生 */
  loop?: boolean;
  /** 各コード（小節）の頭で再生中の index を通知 */
  onStep?: (index: number) => void;
  /** 進行の再生が終わったとき（ループOFF時のみ）に通知 */
  onEnd?: () => void;
}

/**
 * コード進行をバッキングサウンドで再生する。各コード = 1小節（4/4）。
 * 呼び出し側は、これより前に（同じタップ内で）ensureAudio() を済ませておくこと。
 */
export async function playBacking(
  chords: string[],
  bpm = 100,
  opts: PlayOptions = {},
): Promise<void> {
  const { transpose = 0, loop = true, onStep, onEnd } = opts;
  const ok = await ensureAudio();
  const p = loadTone();
  if (!ok || !p || !band) return;
  const Tone = await p;

  await stopAudio();

  const transport = Tone.getTransport();
  transport.bpm.value = bpm;
  transport.timeSignature = 4;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chordEvents: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const compEvents: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const drumEvents: any[] = [];

  chords.forEach((chord, bar) => {
    // コードパッド（小節頭、全音符で持続）
    chordEvents.push({
      time: `${bar}:0:0`,
      notes: chordToPadNotes(chord, transpose),
      index: bar,
    });

    // ピアノコンピング: 2拍目と4拍目の裏で軽く刻む
    const comp = chordToCompNotes(chord, transpose);
    compEvents.push({ time: `${bar}:1:2`, notes: comp });
    compEvents.push({ time: `${bar}:3:2`, notes: comp });

    // ドラム: キック=1・3拍 / スネア=2・4拍 / ハイハット=8分
    drumEvents.push({ time: `${bar}:0:0`, type: "kick" });
    drumEvents.push({ time: `${bar}:2:0`, type: "kick" });
    drumEvents.push({ time: `${bar}:1:0`, type: "snare" });
    drumEvents.push({ time: `${bar}:3:0`, type: "snare" });
    for (let e = 0; e < 8; e++) {
      drumEvents.push({ time: `${bar}:${Math.floor(e / 2)}:${(e % 2) * 2}`, type: "hihat" });
    }
  });

  const b = band;

  const chordPart = new Tone.Part(
    (time: number, ev: { notes: string[]; index: number }) => {
      b.pad.triggerAttackRelease(ev.notes, "1n", time);
      if (onStep) Tone.getDraw().schedule(() => onStep(ev.index), time);
    },
    chordEvents,
  );

  const compPart = new Tone.Part((time: number, ev: { notes: string[] }) => {
    b.comp.triggerAttackRelease(ev.notes, "8n", time);
  }, compEvents);

  const drumPart = new Tone.Part((time: number, ev: { type: string }) => {
    if (ev.type === "kick") {
      b.kick.triggerAttackRelease("C1", "8n", time);
    } else if (ev.type === "snare") {
      b.snare.triggerAttackRelease("16n", time);
      b.snareBody.triggerAttackRelease("G2", "16n", time);
    } else if (ev.type === "hihat") {
      b.hihat.triggerAttackRelease("32n", time);
    }
  }, drumEvents);

  activeParts = [chordPart, compPart, drumPart];
  for (const part of activeParts) part.start(0);

  const totalBars = chords.length;
  if (loop) {
    transport.loop = true;
    transport.loopStart = 0;
    transport.loopEnd = `${totalBars}m`;
  } else {
    transport.loop = false;
    // 終了通知
    transport.scheduleOnce(() => {
      if (onEnd) Tone.getDraw().schedule(() => onEnd(), Tone.now());
    }, `${totalBars}m`);
  }

  transport.position = 0;
  transport.start();
}
