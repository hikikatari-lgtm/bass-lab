// バッキングトラックのデータ。
//  - chords: 1コード = 1小節（4/4）として順に再生される平坦な配列
//  - sections: コード譜表示用（A/Bなどのセクション＋ローマ数字）
//  - scales: おすすめスケール（フレットボードに表示）
//
// fret-lab（ギター版）と同じ収録曲をベース版に移植。

import type { ScaleChoice } from "@/lib/theory";

export interface ChartChord {
  chord: string;
  /** 度数のローマ数字（例: "I", "vi", "♭VII", "V7"） */
  roman: string;
}

export interface ChartSection {
  /** セクション名（A, B, ...） */
  name: string;
  chords: ChartChord[];
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  key: string;
  bpm: number;
  genre: string;
  /** 解説（1行） */
  blurb: string;
  /** 再生用：1コード=1小節で順に鳴らす */
  chords: string[];
  /** コード譜表示用 */
  sections: ChartSection[];
  /** おすすめスケール */
  scales: ScaleChoice[];
}

export const TRACKS: Track[] = [
  {
    id: "isnt-she-lovely",
    title: "Isn't She Lovely",
    artist: "Stevie Wonder",
    key: "E",
    bpm: 118,
    genre: "R&B",
    blurb: "明るいEメジャー。I–vi–IV–V の王道進行でペンタを気持ちよく回す。",
    chords: ["E", "C#m", "A", "B"],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "E", roman: "I" },
          { chord: "C#m", roman: "vi" },
          { chord: "A", roman: "IV" },
          { chord: "B", roman: "V" },
        ],
      },
    ],
    scales: [
      { root: "E", type: "メジャーペンタ" },
      { root: "E", type: "メジャー" },
      { root: "E", type: "ミクソリディアン" },
    ],
  },
  {
    id: "just-the-two-of-us",
    title: "Just the Two of Us",
    artist: "Grover Washington Jr.",
    key: "Ab→Fm",
    bpm: 95,
    genre: "Jazz",
    blurb: "おしゃれな循環。IVΔ7–III7–vi7–V7。Fマイナーペンタが万能。",
    chords: ["Dbmaj7", "C7", "Fm7", "Eb7"],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "Dbmaj7", roman: "IVmaj7" },
          { chord: "C7", roman: "III7" },
          { chord: "Fm7", roman: "vi7" },
          { chord: "Eb7", roman: "V7" },
        ],
      },
    ],
    scales: [
      { root: "F", type: "マイナーペンタ" },
      { root: "Ab", type: "メジャーペンタ" },
      { root: "Ab", type: "メジャー" },
      { root: "F", type: "ナチュラルマイナー" },
    ],
  },
  {
    id: "bags-groove",
    title: "Bags' Groove",
    artist: "Milt Jackson",
    key: "F",
    bpm: 120,
    genre: "Blues",
    blurb: "Fのジャズブルース。12小節。ブルーノートを効かせて。",
    chords: [
      "F7", "Bb7", "F7", "F7",
      "Bb7", "Bb7", "F7", "D7",
      "Gm7", "C7", "F7", "C7",
    ],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "F7", roman: "I7" },
          { chord: "Bb7", roman: "IV7" },
          { chord: "F7", roman: "I7" },
          { chord: "F7", roman: "I7" },
        ],
      },
      {
        name: "B",
        chords: [
          { chord: "Bb7", roman: "IV7" },
          { chord: "Bb7", roman: "IV7" },
          { chord: "F7", roman: "I7" },
          { chord: "D7", roman: "VI7" },
        ],
      },
      {
        name: "C",
        chords: [
          { chord: "Gm7", roman: "ii7" },
          { chord: "C7", roman: "V7" },
          { chord: "F7", roman: "I7" },
          { chord: "C7", roman: "V7" },
        ],
      },
    ],
    scales: [
      { root: "F", type: "ブルース" },
      { root: "F", type: "マイナーペンタ" },
      { root: "F", type: "ミクソリディアン" },
      { root: "F", type: "メジャーペンタ" },
    ],
  },
  {
    id: "bb-blues",
    title: "Bb Blues",
    artist: "Jam Track",
    key: "Bb",
    bpm: 100,
    genre: "Blues",
    blurb: "定番Bbのジャズブルース12小節。ii–Vを混ぜたターンアラウンド。",
    chords: [
      "Bb7", "Eb7", "Bb7", "Bb7",
      "Eb7", "Eb7", "Bb7", "G7",
      "Cm7", "F7", "Bb7", "F7",
    ],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "Bb7", roman: "I7" },
          { chord: "Eb7", roman: "IV7" },
          { chord: "Bb7", roman: "I7" },
          { chord: "Bb7", roman: "I7" },
        ],
      },
      {
        name: "B",
        chords: [
          { chord: "Eb7", roman: "IV7" },
          { chord: "Eb7", roman: "IV7" },
          { chord: "Bb7", roman: "I7" },
          { chord: "G7", roman: "VI7" },
        ],
      },
      {
        name: "C",
        chords: [
          { chord: "Cm7", roman: "ii7" },
          { chord: "F7", roman: "V7" },
          { chord: "Bb7", roman: "I7" },
          { chord: "F7", roman: "V7" },
        ],
      },
    ],
    scales: [
      { root: "Bb", type: "ブルース" },
      { root: "Bb", type: "マイナーペンタ" },
      { root: "Bb", type: "ミクソリディアン" },
      { root: "Bb", type: "メジャーペンタ" },
    ],
  },
  {
    id: "am-pentatonic-jam",
    title: "Am ペンタトニック・ジャム",
    artist: "Jam Track",
    key: "Am",
    bpm: 100,
    genre: "Rock",
    blurb: "Aマイナーのロックジャム。i–♭VII–♭VI–♭VII で疾走感。",
    chords: ["Am", "G", "F", "G"],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "Am", roman: "i" },
          { chord: "G", roman: "♭VII" },
          { chord: "F", roman: "♭VI" },
          { chord: "G", roman: "♭VII" },
        ],
      },
    ],
    scales: [
      { root: "A", type: "マイナーペンタ" },
      { root: "A", type: "ナチュラルマイナー" },
      { root: "A", type: "ブルース" },
      { root: "A", type: "ドリアン" },
    ],
  },
  {
    id: "em-pentatonic-jam",
    title: "Em ペンタトニック・ジャム",
    artist: "Jam Track",
    key: "Em",
    bpm: 100,
    genre: "Rock",
    blurb: "Eマイナーのロックジャム。i–♭VI–♭III–♭VII の鉄板進行。",
    chords: ["Em", "C", "G", "D"],
    sections: [
      {
        name: "A",
        chords: [
          { chord: "Em", roman: "i" },
          { chord: "C", roman: "♭VI" },
          { chord: "G", roman: "♭III" },
          { chord: "D", roman: "♭VII" },
        ],
      },
    ],
    scales: [
      { root: "E", type: "マイナーペンタ" },
      { root: "E", type: "ナチュラルマイナー" },
      { root: "E", type: "ブルース" },
      { root: "E", type: "ドリアン" },
    ],
  },
];

export function getTrack(id: string): Track | undefined {
  return TRACKS.find((t) => t.id === id);
}
