"use client";

import { useEffect, useRef } from "react";

export default function ConfettiClient() {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    // Delay slightly for visual effect
    const timer = setTimeout(async () => {
      const confetti = (await import("canvas-confetti")).default;

      // First burst
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#f43f8a", "#a855f7", "#fb923c", "#facc15", "#4ade80"],
      });

      // Second burst after short delay
      setTimeout(() => {
        confetti({
          particleCount: 60,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: ["#f43f8a", "#a855f7"],
        });
        confetti({
          particleCount: 60,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: ["#fb923c", "#facc15"],
        });
      }, 300);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return null;
}
