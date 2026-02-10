"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fireEmojiCelebration } from "@/lib/confetti";

/** Neobrutalism väripaletti */
const SEGMENT_FILLS = [
  "#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#1dd1a1",
  "#5f27cd", "#ff9f43", "#00d2d3", "#54a0ff", "#a29bfe",
  "#fd79a8", "#00b894", "#e17055", "#0984e3", "#6c5ce7",
  "#e74c3c", "#f39c12", "#3498db", "#2ecc71", "#e91e63",
  "#ff5722", "#8bc34a", "#00bcd4", "#9c27b0",
];

function getDisplayText(text, segmentCount) {
  if (!text) return "?";
  
  // Salli paljon pidempi teksti - truncatoi vasta tarvittaessa
  let maxLen;
  if (segmentCount <= 3) maxLen = 24;
  else if (segmentCount <= 5) maxLen = 18;
  else if (segmentCount <= 8) maxLen = 14;
  else if (segmentCount <= 12) maxLen = 10;
  else maxLen = 8;
  
  if (text.length > maxLen) {
    return text.slice(0, maxLen - 1) + "…";
  }
  return text;
}

function getFontSize(text, segmentCount) {
  const textLen = text?.length || 1;
  
  // Perusfonttikoko segmenttien määrän mukaan
  let baseSize;
  if (segmentCount <= 3) baseSize = 10;
  else if (segmentCount <= 5) baseSize = 8;
  else if (segmentCount <= 8) baseSize = 6.5;
  else if (segmentCount <= 12) baseSize = 5.5;
  else baseSize = 4.5;
  
  // Aggressiivinen skaalaus tekstin pituuden mukaan
  let scale = 1;
  if (textLen > 18) scale = 0.55;
  else if (textLen > 14) scale = 0.65;
  else if (textLen > 10) scale = 0.75;
  else if (textLen > 7) scale = 0.85;
  else if (textLen > 5) scale = 0.92;
  
  return Math.max(3.5, baseSize * scale);
}

export function LuckySpinner({
  items = [],
  onSpin,
  onSpinnerClick,
  className,
  spinTrigger = 0,
}) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [landedItem, setLandedItem] = useState(null);
  const rotationRef = useRef(0);
  const hasItems = items.length > 0;
  const segmentCount = Math.max(items.length, 1);
  const segmentAngle = 360 / segmentCount;

  // Laske mikä segmentti on nuolen kohdalla tietyllä rotaatiolla
  const getSegmentAtArrow = useCallback((rot) => {
    // Normalisoi rotaatio 0-360
    const normalizedRot = ((rot % 360) + 360) % 360;
    
    // Nuoli on ylhäällä (0 astetta visuaalisesti)
    // Segmentti 0 alkaa "kello 12" kohdasta ja menee myötäpäivään
    // Kun pyörä on rotaatiossa R, segmentti i on kohdassa:
    // alkukulma = i * segmentAngle + R (mod 360)
    
    // Nuolen kohdalla oleva kulma on 0 (ylhäällä)
    // Etsitään segmentti jonka alue sisältää kulman 0
    
    for (let i = 0; i < segmentCount; i++) {
      // Segmentin alku ja loppu rotaation jälkeen
      let segStart = (i * segmentAngle + normalizedRot) % 360;
      let segEnd = ((i + 1) * segmentAngle + normalizedRot) % 360;
      
      // Tarkista sisältääkö segmentti kulman 0 (nuolen)
      if (segEnd < segStart) {
        // Segmentti ylittää 0/360 rajan
        if (0 >= segStart || 0 < segEnd) return i;
      } else {
        if (0 >= segStart && 0 < segEnd) return i;
      }
    }
    return 0;
  }, [segmentCount, segmentAngle]);

  const spin = useCallback(() => {
    if (isSpinning || !hasItems) return;
    setIsSpinning(true);
    setLandedItem(null);

    // Satunnainen pyöritys: 5-8 täyttä kierrosta + satunnainen loppukulma
    const fullTurns = 5 + Math.random() * 3;
    const randomAngle = Math.random() * 360;
    const totalDegrees = fullTurns * 360 + randomAngle;

    const duration = 5000;
    const startTime = performance.now();
    const startRotation = rotationRef.current;
    const finalRotation = startRotation + totalDegrees;

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const current = startRotation + totalDegrees * easeOut;
      rotationRef.current = current;
      setRotation(current);
      
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setIsSpinning(false);
        // Laske mikä segmentti on nuolen kohdalla
        const landedIndex = getSegmentAtArrow(finalRotation);
        const landed = items[landedIndex] ?? null;
        setLandedItem(landed);
        onSpin?.(landed);
        if (landed) fireEmojiCelebration();
      }
    }
    requestAnimationFrame(tick);
  }, [items, hasItems, isSpinning, onSpin, getSegmentAtArrow]);

  const spinRef = useRef(spin);
  spinRef.current = spin;
  
  useEffect(() => {
    if (spinTrigger > 0 && hasItems) spinRef.current();
  }, [spinTrigger, hasItems]);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSpinning && hasItems) {
      onSpinnerClick?.();
    }
  };

  // SVG viewbox
  const size = 200;
  const center = size / 2;
  const outerRadius = 92;
  const innerRadius = 18;

  return (
    <div className={cn("flex flex-col items-center w-full", className)}>
      {/* Nuoli ylhäällä */}
      <div className="mb-1">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
          <polygon
            points="9,12 0,0 18,0"
            fill="var(--foreground)"
          />
        </svg>
      </div>

      <div 
        className="relative w-full max-w-[min(88vw,580px)] lg:max-w-[680px] aspect-square cursor-pointer"
        onClick={handleClick}
        onTouchEnd={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Pyöräytä onnenpyörää"
      >
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full select-none"
          style={{ touchAction: "manipulation" }}
        >
          {/* Neobrutalism shadow/offset */}
          <circle
            cx={center + 4}
            cy={center + 4}
            r={outerRadius}
            fill="var(--foreground)"
          />

          {/* Valkoinen tausta */}
          <circle
            cx={center}
            cy={center}
            r={outerRadius}
            fill="var(--card)"
            stroke="var(--foreground)"
            strokeWidth="3"
          />

          {/* Pyörivä osa */}
          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${center}px ${center}px` }}>
            {Array.from({ length: segmentCount }).map((_, i) => {
              const startAngle = (i * segmentAngle - 90) * (Math.PI / 180);
              const endAngle = ((i + 1) * segmentAngle - 90) * (Math.PI / 180);
              const largeArc = segmentAngle > 180 ? 1 : 0;
              
              const x1 = center + outerRadius * Math.cos(startAngle);
              const y1 = center + outerRadius * Math.sin(startAngle);
              const x2 = center + outerRadius * Math.cos(endAngle);
              const y2 = center + outerRadius * Math.sin(endAngle);
              const ix1 = center + innerRadius * Math.cos(startAngle);
              const iy1 = center + innerRadius * Math.sin(startAngle);
              const ix2 = center + innerRadius * Math.cos(endAngle);
              const iy2 = center + innerRadius * Math.sin(endAngle);
              
              const d = `M ${ix1} ${iy1} L ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix1} ${iy1} Z`;
              
              // Teksti - lähellä ulkoreunaa
              const midAngleDeg = i * segmentAngle + segmentAngle / 2;
              const midAngle = (midAngleDeg - 90) * (Math.PI / 180);
              const textRadius = outerRadius * 0.62; // Sopivasti keskellä, ei liian lähellä reunaa
              const textX = center + textRadius * Math.cos(midAngle);
              const textY = center + textRadius * Math.sin(midAngle);
              
              // Rotaatio: tekstin alapuoli keskustaan, yläpuoli ulkoreunaan
              // +90 kääntää tekstin osoittamaan ulospäin säteen suuntaan
              const textRotation = midAngleDeg + 90;
              
              const rawText = items[i]?.title ?? "";
              const displayText = getDisplayText(rawText, segmentCount);
              const fontSize = getFontSize(displayText, segmentCount);
              const fillColor = SEGMENT_FILLS[i % SEGMENT_FILLS.length];
              
              // Fontin paino - pienempi teksti ohuemmalla
              const fontWeight = fontSize < 5 ? 600 : 700;

              return (
                <g key={i}>
                  <path
                    d={d}
                    fill={fillColor}
                    stroke="var(--foreground)"
                    strokeWidth={2}
                  />
                  <text
                    x={textX}
                    y={textY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                    className="font-heading"
                    style={{
                      fill: "var(--foreground)",
                      fontSize: `${fontSize}px`,
                      fontWeight: fontWeight,
                    }}
                  >
                    {displayText}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Keskusnappi - neobrutalism */}
          <circle
            cx={center + 2}
            cy={center + 2}
            r={innerRadius + 4}
            fill="var(--foreground)"
          />
          <circle
            cx={center}
            cy={center}
            r={innerRadius + 4}
            fill="var(--main)"
            stroke="var(--foreground)"
            strokeWidth="3"
          />
        </svg>

        {/* Backdrop blur kun valinta on tehty */}
        <AnimatePresence>
          {landedItem && !isSpinning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-full backdrop-blur-[2px] bg-white/5"
            />
          )}
        </AnimatePresence>

        {/* Ohjeteksti */}
        <AnimatePresence>
          {!isSpinning && !landedItem && hasItems && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="rounded-base border-2 border-border bg-card px-4 py-2 text-center shadow-shadow">
                <p className="text-sm font-heading text-foreground">Klikkaa tai paina välilyöntiä</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Valinta keskellä */}
        <AnimatePresence>
          {landedItem && !isSpinning && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", damping: 15, stiffness: 300 }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-10"
            >
              <div className="rounded-base border-2 border-border bg-card px-8 py-6 text-center shadow-shadow max-w-[85%]">
                <p className="mb-2 text-sm font-base uppercase tracking-wider text-muted-foreground">
                  Tee seuraavaksi:
                </p>
                <p className="font-heading text-2xl sm:text-3xl leading-tight text-foreground">
                  {landedItem.title}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
