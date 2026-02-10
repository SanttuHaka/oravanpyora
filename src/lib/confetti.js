import confetti from "canvas-confetti";

const COLORS = [
  "#6c5ce7",
  "#00b894",
  "#fd79a8",
  "#fdcb6e",
  "#e17055",
  "#a29bfe",
  "#ffeaa7",
  "#81ecec",
];

/** Koko ruudun konfettisade ylhäältä alas */
export function fullScreenShower() {
  const count = 250;
  const defaults = { origin: { y: 0 }, zIndex: 9999, colors: COLORS };

  confetti({ ...defaults, particleCount: count * 0.4, spread: 100, startVelocity: 30 });
  confetti({ ...defaults, particleCount: count * 0.3, spread: 120, startVelocity: 25, scalar: 0.9 });
  confetti({ ...defaults, particleCount: count * 0.3, spread: 100, startVelocity: 35, decay: 0.92 });
}

/** Poksahdus tietyssä kohdassa (esim. checkbox) */
export function fireConfettiBurst(clientX, clientY) {
  if (typeof window === "undefined") return;
  const x = clientX / window.innerWidth;
  const y = clientY / window.innerHeight;

  confetti({
    particleCount: 80,
    spread: 70,
    origin: { x, y },
    startVelocity: 35,
    zIndex: 9999,
    colors: COLORS,
  });
}

/** Yhdistetty: ensin poksahdus (jos koordinaatit), sitten koko ruudun sade */
export function fireConfetti(burstPosition = null) {
  if (
    burstPosition &&
    typeof burstPosition === "object" &&
    "x" in burstPosition &&
    "y" in burstPosition
  ) {
    fireConfettiBurst(burstPosition.x, burstPosition.y);
  }
  fullScreenShower();
}

/** Emoji-sade kun spinneri pysähtyy */
export function fireEmojiCelebration() {
  if (typeof window === "undefined") return;
  
  // Hassuja emojeita
  const emojis = [
    "🎉", "✨", "🔥", "💪", "🚀", "💯", "🏆", "👑",
    "💩", "🍆", "🍑", "🤪", "🥳", "🐿️", "🎰",
  ];
  
  // Isot emojit
  const shapes = emojis.map(emoji => 
    confetti.shapeFromText({ text: emoji, scalar: 3.5 })
  );

  const defaults = {
    spread: 360,
    ticks: 80,
    gravity: 0.7,
    decay: 0.92,
    startVelocity: 22,
    shapes: shapes,
    scalar: 3.5,
    zIndex: 9999,
  };

  // Purskahdus keskeltä
  confetti({
    ...defaults,
    particleCount: 15,
    origin: { x: 0.5, y: 0.5 },
  });

  // Sivuilta tulevat tykit
  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 10,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.6 },
    });
    confetti({
      ...defaults,
      particleCount: 10,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.6 },
    });
  }, 150);
}

/** Mini-juhla (kevyempi versio) */
export function fireMiniCelebration() {
  if (typeof window === "undefined") return;
  
  const emojis = ["🎯", "✅", "👍"];
  const shapes = emojis.map(emoji => 
    confetti.shapeFromText({ text: emoji, scalar: 1.5 })
  );

  confetti({
    particleCount: 8,
    spread: 60,
    origin: { x: 0.5, y: 0.5 },
    shapes: shapes,
    scalar: 1.5,
    ticks: 80,
    gravity: 1,
    zIndex: 9999,
  });
}
