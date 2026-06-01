// 4弦ベースのフレットボード（SVG・横向き）。
//   弦は横、フレットは縦。上から G(1弦) → D → A → E(4弦/最低音)。
//   スケール構成音をドットで表示し、度数別に色分けする。
//
//   色分け:
//     ルート = 赤 / 3度 = ゴールド / 5度 = 青 / 7度 = 緑 / その他 = グレー

import {
  BASS_STRINGS,
  type DegreeClass,
  type FretNote,
} from "@/lib/theory";

const DOT_FILL: Record<DegreeClass, string> = {
  root: "#ef4444",
  third: "#d4af37",
  fifth: "#3b82f6",
  seventh: "#22c55e",
  other: "#d1d5db",
};
// 文字色: ゴールド/グレーのドットは暗い文字、それ以外は白文字
const DOT_TEXT: Record<DegreeClass, string> = {
  root: "#ffffff",
  third: "#1a1a00",
  fifth: "#ffffff",
  seventh: "#06210f",
  other: "#0a0a0b",
};

// 弦の太さ（上=細いG 〜 下=太いE）
const STRING_W = [1.4, 1.9, 2.6, 3.4];

const POS_MARKS = [3, 5, 7, 9, 12];

// レイアウト定数
const LEFT = 28; // 弦ラベル領域
const NUT = LEFT + 30;
const FRETW = 54;
const Y0 = 46; // 1弦目のy
const YGAP = 46;
const BOARD_TOP = 22;
const FRETNUM_Y = 224;

export interface FretboardProps {
  /** buildFretboard() の戻り値（弦ごと・上から G,D,A,E の並び） */
  fretboard: FretNote[][];
  /** 表示モード: 度数 or 音名 */
  display: "degree" | "note";
  maxFret?: number;
}

export default function Fretboard({ fretboard, display, maxFret = 15 }: FretboardProps) {
  const width = NUT + maxFret * FRETW + 24;
  const height = 244;
  const boardBottom = Y0 + 3 * YGAP + 22;
  const yString = (i: number) => Y0 + i * YGAP;
  const fretLineX = (n: number) => NUT + n * FRETW;
  const fretCenterX = (n: number) => (n === 0 ? NUT - 16 : NUT + (n - 0.5) * FRETW);
  const markY = (yString(1) + yString(2)) / 2;

  return (
    <div className="fretboard-scroll w-full overflow-x-auto pb-2">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="4弦ベースのフレットボード"
        className="select-none"
      >
        {/* 指板の背景 */}
        <rect
          x={NUT}
          y={BOARD_TOP}
          width={maxFret * FRETW}
          height={boardBottom - BOARD_TOP}
          fill="#1a140c"
          rx={4}
        />

        {/* ポジションマーク */}
        {POS_MARKS.map((n) =>
          n === 12 ? (
            <g key={n}>
              <circle cx={fretCenterX(n)} cy={yString(0) + 14} r={5} fill="#3a342a" />
              <circle cx={fretCenterX(n)} cy={yString(3) - 14} r={5} fill="#3a342a" />
            </g>
          ) : (
            <circle key={n} cx={fretCenterX(n)} cy={markY} r={5} fill="#3a342a" />
          ),
        )}

        {/* フレット線 */}
        {Array.from({ length: maxFret + 1 }, (_, n) => (
          <line
            key={n}
            x1={fretLineX(n)}
            y1={BOARD_TOP}
            x2={fretLineX(n)}
            y2={boardBottom}
            stroke={n === 0 ? "#e8e8e8" : "#5a4f3a"}
            strokeWidth={n === 0 ? 5 : 1.5}
            strokeLinecap="round"
          />
        ))}

        {/* 弦 */}
        {BASS_STRINGS.map((str, i) => (
          <g key={str.num}>
            <line
              x1={NUT}
              y1={yString(i)}
              x2={fretLineX(maxFret)}
              y2={yString(i)}
              stroke="#8a8270"
              strokeWidth={STRING_W[i]}
            />
            {/* 弦ラベル */}
            <text
              x={LEFT - 4}
              y={yString(i) + 4}
              textAnchor="end"
              fontSize={13}
              fontWeight={700}
              fill="#d4af37"
            >
              {str.label}
            </text>
          </g>
        ))}

        {/* スケール音のドット */}
        {fretboard.map((stringNotes, i) =>
          stringNotes.map((n) => (
            <g key={`${i}-${n.fret}`}>
              <circle
                cx={fretCenterX(n.fret)}
                cy={yString(i)}
                r={15}
                fill={DOT_FILL[n.cls]}
                stroke={n.cls === "root" ? "#fff" : "rgba(0,0,0,0.35)"}
                strokeWidth={n.cls === "root" ? 2 : 1}
              />
              <text
                x={fretCenterX(n.fret)}
                y={yString(i) + 4}
                textAnchor="middle"
                fontSize={n.cls === "root" ? 12 : 11}
                fontWeight={700}
                fill={DOT_TEXT[n.cls]}
              >
                {display === "degree" ? n.degree : n.note}
              </text>
            </g>
          )),
        )}

        {/* フレット番号 */}
        {Array.from({ length: maxFret + 1 }, (_, n) => (
          <text
            key={n}
            x={fretCenterX(n)}
            y={FRETNUM_Y}
            textAnchor="middle"
            fontSize={11}
            fill={POS_MARKS.includes(n) ? "#d4af37" : "#6b6b72"}
            fontWeight={POS_MARKS.includes(n) ? 700 : 400}
          >
            {n}
          </text>
        ))}
      </svg>
    </div>
  );
}
