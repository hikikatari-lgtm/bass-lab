# Bass Lab — プロジェクトガイド（CLAUDE.md）

4弦ベーシスト向けのスケール練習アプリ。バッキングトラックに合わせて、フレットボード上に
表示されたスケールを見ながら自由に弾く。fret-lab（ギター版）のベース版。

**コンセプト**: 「バッキングに合わせて自由に弾く — Built for bassists」

## 技術スタック

- Next.js 16（App Router）+ TypeScript
- Tailwind CSS 3
- Tone.js 15（バッキングトラックをブラウザ内生成）

dev ポートは `3215`（`npm run dev`）。

## ディレクトリ構成

```
app/
  layout.tsx              ルート（ダークテーマ・メタデータ）
  page.tsx                トップ: バッキングトラック一覧
  track/[id]/page.tsx     トラック詳細（プレイヤー / スケール / フレットボード / コード譜）
  globals.css             ダークテーマ + ゴールドのアクセント
components/
  Fretboard.tsx           4弦ベースのフレットボード（SVG・横向き）
lib/
  theory.ts               スケール定義・度数計算・フレットボード展開・コード解析・移調
  audio.ts                Tone.js バッキングエンジン（★ベース音なし）
data/
  tracks.ts               収録曲（コード進行・セクション・おすすめスケール）
```

## デザインルール

- ダークテーマ（黒 `#0a0a0b` 背景）+ ゴールドのアクセント `#d4af37`（他アプリと統一）
- モバイル対応必須。フレットボードは横スクロール（`.fretboard-scroll`）
- 見出しは `.text-gold-gradient`、背景は `.bg-radial-gold`

## ベース版の要点（fret-lab との違い）

1. **4弦**（ギターの6弦ではない）。チューニングは E-A-D-G。
   開放弦 MIDI: 4弦E=28(E1) / 3弦A=33(A1) / 2弦D=38(D2) / 1弦G=43(G2)。
   `lib/theory.ts` の `BASS_STRINGS` で定義（配列先頭=画面上=高音弦G）。
2. **バッキングにベース音を入れない**（ユーザーが弾くため）。
   `lib/audio.ts` のパート: コードパッド / ドラム / ピアノコンピングのみ。
3. **度数の色分け**: ルート=赤 / 3度=ゴールド / 5度=青 / 7度=緑 / その他=グレー。
   `lib/theory.ts` の `degreeClass()` と `components/Fretboard.tsx` の `DOT_FILL`。

## スケール

`lib/theory.ts` の `SCALES` にルートからの半音インターバルで定義。
`buildFretboard(root, type, maxFret)` が各弦 0〜maxFret のポジションを自動計算して返す。
おすすめスケールは `data/tracks.ts` の各トラック `scales: ScaleChoice[]`（`{ root, type }`）。

## バッキングエンジン（lib/audio.ts）

chord-analysis-lab のバンドサウンドエンジンを踏襲。

- SSR 対策で Tone.js は動的 import。`preloadAudio()` で先読み。
- **iOS Safari**: `ensureAudio()`（`Tone.start`）は必ずユーザー操作（タップ）の中で最初に呼ぶ。
- `playBacking(chords, bpm, { transpose, loop, onStep, onEnd })`。各コード = 1小節（4/4）。
- テンポはライブ更新（`setBpm`）。キー移調・ループ切替は再スケジュール（再生中は作り直し）。

## 収録曲（data/tracks.ts）

Isn't She Lovely / Just the Two of Us / Bags' Groove / Bb Blues /
Am ペンタトニック・ジャム / Em ペンタトニック・ジャム。

新曲を足すときは `TRACKS` に1要素追加するだけ（`chords` の小節数と `sections` の合計が一致すること）。

## デプロイ

Vercel（`npx vercel --prod`）。GitHub: `bass-lab`。
