"use client";

const BULBS = 36;

const bulbs = Array.from({ length: BULBS }, (_, i) => ({ id: i }));

export default function ChristmasLights() {
  return (
    <div className="xmas-lights" aria-hidden="true">
      {bulbs.map((b) => (
        <i key={b.id} className="xmas-bulb" />
      ))}
    </div>
  );
}
