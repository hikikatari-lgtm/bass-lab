// 音楽理論ユーティリティ。
//  - コードシンボル → 音名（バッキング再生用ボイシング）
//  - スケール定義とフレットボード上のポジション計算
//  - 移調（キー変更スライダー用）
//
// ※ ベース版なので「ベースライン」は生成しない（ユーザーが弾くため）。

// ───────────────────────── ピッチクラス ─────────────────────────

const PC: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  "E#": 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

/** ピッチクラス（0-11）を音名へ。flat=true でフラット表記 */
export function pcName(pc: number, flat = false): string {
  const i = ((pc % 12) + 12) % 12;
  return (flat ? FLAT_NAMES : SHARP_NAMES)[i];
}

/** ルート名からフラット表記を使うべきか（フラット系/マイナー系のキーで自然な表記にする） */
export function preferFlats(rootName: string): boolean {
  return /b/.test(rootName) || ["F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"].includes(rootName);
}

// ───────────────────────── スケール ─────────────────────────

// 半音インターバル（ルートからの距離）
export const SCALES: Record<string, number[]> = {
  メジャー: [0, 2, 4, 5, 7, 9, 11],
  ナチュラルマイナー: [0, 2, 3, 5, 7, 8, 10],
  メジャーペンタ: [0, 2, 4, 7, 9],
  マイナーペンタ: [0, 3, 5, 7, 10],
  ブルース: [0, 3, 5, 6, 7, 10],
  ドリアン: [0, 2, 3, 5, 7, 9, 10],
  ミクソリディアン: [0, 2, 4, 5, 7, 9, 10],
  ハーモニックマイナー: [0, 2, 3, 5, 7, 8, 11],
  メロディックマイナー: [0, 2, 3, 5, 7, 9, 11],
};

export type ScaleType = keyof typeof SCALES;

export interface ScaleChoice {
  /** ルート音名（例: "E", "Ab"） */
  root: string;
  /** スケール種別 */
  type: ScaleType;
}

/** スケール選択の表示ラベル（例: "E メジャーペンタ"） */
export function scaleLabel(s: ScaleChoice): string {
  return `${s.root} ${s.type}`;
}

export function rootPcOf(rootName: string): number {
  return PC[rootName] ?? 0;
}

// 度数の分類（色分け用）。rel = ルートからの半音差(0-11)。
export type DegreeClass = "root" | "third" | "fifth" | "seventh" | "other";

export function degreeClass(rel: number): DegreeClass {
  const r = ((rel % 12) + 12) % 12;
  if (r === 0) return "root";
  if (r === 3 || r === 4) return "third";
  if (r === 7) return "fifth";
  if (r === 10 || r === 11) return "seventh";
  return "other";
}

// 度数ラベル（♭付き）。
const DEGREE_LABELS = ["R", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];
export function degreeLabel(rel: number): string {
  return DEGREE_LABELS[((rel % 12) + 12) % 12];
}

// ───────────────────────── フレットボード ─────────────────────────

// 標準4弦ベースのチューニング（開放弦の MIDI ノート番号）。
//   4弦(E)=E1=28, 3弦(A)=A1=33, 2弦(D)=D2=38, 1弦(G)=G2=43
// 表示は高音弦(G)を上、低音弦(E)を下に並べる（タブ譜と同じ並び）。
export interface BassString {
  /** 弦番号（1=最高音G 〜 4=最低音E） */
  num: number;
  /** 弦の音名ラベル */
  label: string;
  /** 開放弦の MIDI ノート番号 */
  openMidi: number;
}

// 配列の先頭が画面の一番上（高音弦 G）。
export const BASS_STRINGS: BassString[] = [
  { num: 1, label: "G", openMidi: 43 },
  { num: 2, label: "D", openMidi: 38 },
  { num: 3, label: "A", openMidi: 33 },
  { num: 4, label: "E", openMidi: 28 },
];

export interface FretNote {
  stringNum: number;
  fret: number;
  midi: number;
  pc: number;
  /** ルートからの半音差(0-11) */
  rel: number;
  cls: DegreeClass;
  /** 度数ラベル（R, ♭3, 5 ...） */
  degree: string;
  /** 音名（E, F# ...） */
  note: string;
}

/**
 * 指定スケール（ルート＋種別）を、各弦 0〜maxFret の範囲でフレットボードに展開する。
 * 戻り値は弦ごと（BASS_STRINGS と同じ並び＝上から G,D,A,E）の FretNote 配列。
 */
export function buildFretboard(
  rootName: string,
  type: ScaleType,
  maxFret = 15,
): FretNote[][] {
  const rootPc = rootPcOf(rootName);
  const intervals = SCALES[type];
  const flat = preferFlats(rootName);
  const inScale = new Set(intervals.map((iv) => ((rootPc + iv) % 12)));

  return BASS_STRINGS.map((str) => {
    const notes: FretNote[] = [];
    for (let fret = 0; fret <= maxFret; fret++) {
      const midi = str.openMidi + fret;
      const pc = midi % 12;
      if (!inScale.has(pc)) continue;
      const rel = ((pc - rootPc) % 12 + 12) % 12;
      notes.push({
        stringNum: str.num,
        fret,
        midi,
        pc,
        rel,
        cls: degreeClass(rel),
        degree: degreeLabel(rel),
        note: pcName(pc, flat),
      });
    }
    return notes;
  });
}

// ───────────────────────── コード（バッキング再生用） ─────────────────────────

// コードタイプ → ルートからの半音インターバル
const QUALITY: Record<string, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  dom7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  mMaj7: [0, 3, 7, 11],
  maj6: [0, 4, 7, 9],
  min6: [0, 3, 7, 9],
  sus4: [0, 5, 7],
  dom9: [0, 4, 7, 10, 14],
};

interface ParsedChord {
  rootPc: number;
  bassPc: number;
  intervals: number[];
}

function parseRoot(s: string): { pc: number; rest: string } {
  const two = s.slice(0, 2);
  if (PC[two] !== undefined && (two[1] === "#" || two[1] === "b")) {
    return { pc: PC[two], rest: s.slice(2) };
  }
  const one = s.slice(0, 1);
  if (PC[one] !== undefined) return { pc: PC[one], rest: s.slice(1) };
  return { pc: 0, rest: s.slice(1) };
}

function parseQuality(rest: string): number[] {
  const q = rest
    .replace(/\s+/g, "")
    .replace(/△/g, "maj")
    .replace(/[()]/g, "");

  if (/^m7b5$|^min7b5$|^ø7?$/.test(q)) return QUALITY.m7b5;
  if (/^m\(?maj7\)?$|^mM7$|^minmaj7$/.test(q)) return QUALITY.mMaj7;
  if (/^dim7$|^o7$/.test(q)) return QUALITY.dim7;
  if (/^dim$|^o$/.test(q)) return QUALITY.dim;
  if (/^aug$|^\+$/.test(q)) return QUALITY.aug;
  if (/^sus4?$/.test(q)) return QUALITY.sus4;
  if (/^m6$|^min6$/.test(q)) return QUALITY.min6;
  if (/^6$/.test(q)) return QUALITY.maj6;
  if (/^maj9$|^M9$/.test(q)) return QUALITY.maj7;
  if (/^9$/.test(q)) return QUALITY.dom9;
  if (/^m9$|^min9$/.test(q)) return QUALITY.min7;
  if (/^maj7$|^M7$/.test(q)) return QUALITY.maj7;
  if (/^m7$|^min7$/.test(q)) return QUALITY.min7;
  if (/^7$/.test(q)) return QUALITY.dom7;
  if (/^m$|^min$|^-$/.test(q)) return QUALITY.min;
  return QUALITY.maj;
}

export function parseChord(chord: string): ParsedChord {
  let work = chord.trim();
  let bassStr: string | null = null;
  const slash = work.indexOf("/");
  if (slash !== -1) {
    bassStr = work.slice(slash + 1);
    work = work.slice(0, slash);
  }
  const { pc: rootPc, rest } = parseRoot(work);
  const intervals = parseQuality(rest);
  const bassPc = bassStr ? parseRoot(bassStr).pc : rootPc;
  return { rootPc, bassPc, intervals };
}

function midiToName(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1; // MIDI 60 = C4
  return `${SHARP_NAMES[pc]}${octave}`;
}

function pcToMidi(pc: number, octave: number): number {
  return (octave + 1) * 12 + pc;
}

/**
 * コードパッド用の音名配列。中音域（オクターブ3〜）のコードトーンのみ。
 * transpose: 半音単位の移調（キー変更スライダー）。
 */
export function chordToPadNotes(chord: string, transpose = 0, baseOctave = 3): string[] {
  const { rootPc, intervals } = parseChord(chord);
  const rootMidi = pcToMidi(rootPc, baseOctave) + transpose;
  return intervals.map((iv) => midiToName(rootMidi + iv));
}

/**
 * ピアノコンピング用。中高音域（オクターブ4）の軽いコード。
 */
export function chordToCompNotes(chord: string, transpose = 0, baseOctave = 4): string[] {
  const { rootPc, intervals } = parseChord(chord);
  const rootMidi = pcToMidi(rootPc, baseOctave) + transpose;
  // 三和音＋（あれば）7thまで。上に重ねすぎない。
  return intervals.slice(0, 4).map((iv) => midiToName(rootMidi + iv));
}

/**
 * コードシンボルを transpose 半音だけ移調して表示用シンボルを返す。
 * 例: transposeChordSymbol("D#7", 1) → "E7"、("G#m/B", 2) → "A#m/C#"
 */
export function transposeChordSymbol(chord: string, transpose = 0, flat = false): string {
  if (!transpose) return chord;
  const shift = (s: string): { out: string; rest: string } => {
    const { pc, rest } = parseRoot(s);
    return { out: pcName((pc + transpose) % 12, flat), rest };
  };
  const slash = chord.indexOf("/");
  if (slash !== -1) {
    const head = shift(chord.slice(0, slash));
    const bass = shift(chord.slice(slash + 1));
    return `${head.out}${head.rest}/${bass.out}${bass.rest}`;
  }
  const head = shift(chord);
  return `${head.out}${head.rest}`;
}
