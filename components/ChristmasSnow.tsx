"use client";

const FLAKES = 28;

// Deterministic pseudo-random in [0, 1) — identical on server and client,
// so no hydration mismatch.
function seeded(seed: number): number {
  const x = Math.sin(seed * 999.7) * 10000;
  return x - Math.floor(x);
}

const flakes = Array.from({ length: FLAKES }, (_, i) => ({
  id: i,
  left: `${(seeded(i * 7 + 1) * 100).toFixed(2)}%`,
  size: `${(3 + seeded(i * 7 + 2) * 5).toFixed(2)}px`,
  duration: `${(9 + seeded(i * 7 + 3) * 9).toFixed(3)}s`,
  sway: `${((9 + seeded(i * 7 + 3) * 9) * 0.55).toFixed(3)}s`,
  delay: `${(-seeded(i * 7 + 4) * 18).toFixed(3)}s`,
  drift: `${(10 + seeded(i * 7 + 5) * 30).toFixed(2)}px`,
  opacity: (0.35 + seeded(i * 7 + 6) * 0.55).toFixed(3),
}));

export default function ChristmasSnow() {
  return (
    <div className="xmas-snow" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="xmas-flake"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}, ${f.sway}`,
            animationDelay: `${f.delay}, ${f.delay}`,
            ["--drift" as string]: f.drift,
          }}
        />
      ))}
    </div>
  );
}
