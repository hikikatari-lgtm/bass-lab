import Link from "next/link";
import { TRACKS } from "@/data/tracks";

const GENRE_STYLE: Record<string, string> = {
  "R&B": "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Jazz: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Blues: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Rock: "bg-red-500/15 text-red-300 border-red-500/30",
};

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-20 pt-14 sm:pt-20">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl">
          Bass Lab
        </h1>
        <p className="mt-3 text-sm text-neutral-400 sm:text-base">
          バッキングに合わせて自由に弾く — Built for bassists
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {TRACKS.map((t, i) => (
          <li
            key={t.id}
            className="animate-fade-in-up"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <Link
              href={`/track/${t.id}`}
              className="group block rounded-2xl border border-ink-border bg-ink-card/80 p-4 transition hover:border-gold/50 hover:bg-ink-card sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-neutral-100 group-hover:text-gold-light sm:text-xl">
                    {t.title}
                  </h2>
                  <p className="mt-0.5 truncate text-sm text-neutral-500">
                    {t.artist}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    GENRE_STYLE[t.genre] ?? "bg-neutral-700/30 text-neutral-300 border-neutral-600/40"
                  }`}
                >
                  {t.genre}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-gold/10 px-2 py-0.5 text-xs font-semibold text-gold">
                  Key: {t.key}
                </span>
                <span className="rounded-md bg-neutral-700/30 px-2 py-0.5 text-xs font-medium text-neutral-300">
                  ♩ = {t.bpm}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                {t.blurb}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <footer className="mt-12 text-center text-xs text-neutral-600">
        4弦ベース（E-A-D-G）・スケール練習 — Bass Lab
      </footer>
    </main>
  );
}
