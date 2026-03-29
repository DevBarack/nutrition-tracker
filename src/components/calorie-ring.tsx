"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/translations";

interface CalorieRingProps {
  consumed: number;
  goal: number;
}

export function CalorieRing({ consumed, goal }: CalorieRingProps) {
  const { lang } = useStore();
  const percentage = goal > 0 ? Math.min((consumed / goal) * 100, 100) : 0;
  const remaining = Math.max(goal - consumed, 0);
  const overBudget = consumed > goal;

  const vbW = 200;
  const vbH = 160;
  const cx = vbW / 2;
  const cy = 95;
  const radius = 75;
  const strokeW = 12;

  const startAngle = 150;
  const sweepAngle = 240;

  function polar(angle: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function makeArc(start: number, end: number) {
    const s = polar(start);
    const e = polar(end);
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${e.x} ${e.y}`;
  }

  // Use strokeDasharray/offset for smooth animation instead of changing path d
  const totalArcLength = (sweepAngle / 360) * (2 * Math.PI * radius);
  const filledLength = (percentage / 100) * totalArcLength;
  const fullArc = makeArc(startAngle, startAngle + sweepAngle);

  const color = overBudget ? "#ef4444" : "#c8e972";
  const colorEnd = overBudget ? "#f87171" : "#10b981";

  const ticks = Array.from({ length: 31 }, (_, i) => {
    const angle = startAngle + (sweepAngle * i) / 30;
    const isMajor = i % 6 === 0;
    const inner = isMajor ? radius - 13 : radius - 8;
    const outer = radius - 2;
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
      x1: cx + inner * Math.cos(rad), y1: cy + inner * Math.sin(rad),
      x2: cx + outer * Math.cos(rad), y2: cy + outer * Math.sin(rad),
      isMajor, active: (i / 30) * 100 <= percentage,
    };
  });

  const textY = cy - 8;

  return (
    <div className="mx-auto w-full max-w-[280px] sm:max-w-[320px]">
      <svg width="100%" viewBox={`0 0 ${vbW} ${vbH}`} className="overflow-visible">
        <defs>
          <linearGradient id="gg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={colorEnd} />
          </linearGradient>
          <filter id="gl">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Background arc (full) */}
        <path d={fullArc} fill="none" stroke="#1a1a1a" strokeWidth={strokeW} strokeLinecap="round" />

        {/* Progress arc — uses dash trick for smooth transitions */}
        <path
          d={fullArc}
          fill="none"
          stroke="url(#gg)"
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray={`${totalArcLength}`}
          strokeDashoffset={totalArcLength - filledLength}
          filter="url(#gl)"
          style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
        />

        {/* Tick marks */}
        {ticks.map((tk, i) => (
          <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2}
            stroke={tk.active ? color : "#222"} strokeWidth={tk.isMajor ? 2 : 0.8} strokeLinecap="round"
            style={{ transition: "stroke 0.3s ease" }} />
        ))}

        {/* Center text */}
        <text x={cx} y={textY} textAnchor="middle" dominantBaseline="central"
          fill="white" fontSize="38" fontWeight="bold" fontFamily="inherit">
          {remaining}
        </text>
        <text x={cx} y={textY + 22} textAnchor="middle" dominantBaseline="central"
          fill="#666" fontSize="11" fontFamily="inherit">
          {overBudget ? t(lang, "over") : t(lang, "remaining")}
        </text>

      </svg>
    </div>
  );
}
