import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Circuit-framed retro corporate mark inspired by Intel Cognitive Processing Industries */}
      <svg
        viewBox="0 0 184 52"
        className={compact ? 'h-8 w-auto' : 'h-10 w-auto'}
        fill="none"
        aria-label="PROVISION Cognitive Meal Systems"
      >
        {/* Outer double-line slanted circuit frame */}
        <path
          d="M14 6 H172 L164 42 H10 L18 6 Z"
          stroke="#2589FF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M19 10 H166 L160 38 H16 L22 10 Z"
          stroke="#38BDF8"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinejoin="round"
        />
        {/* Circuit nodes top-right */}
        <circle cx="116" cy="6" r="2.1" fill="#060A12" stroke="#38BDF8" strokeWidth="1.2" />
        <circle cx="136" cy="6" r="2.1" fill="#060A12" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="118" y1="6" x2="134" y2="6" stroke="#38BDF8" strokeWidth="1.2" />
        <circle cx="152" cy="42" r="2.1" fill="#060A12" stroke="#2589FF" strokeWidth="1.2" />

        {/* Crisp phosphor wordmark */}
        <text
          x="90"
          y="30"
          textAnchor="middle"
          fill="#EDF3FC"
          fontFamily="Chakra Petch, Space Grotesk, sans-serif"
          fontWeight="700"
          fontSize="21"
          letterSpacing="2.4"
        >
          PROVISION
        </text>
      </svg>
      {!compact && (
        <div className="hidden sm:flex flex-col leading-tight">
          <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#38BDF8] uppercase">
            COGNITIVE MEAL SYSTEMS
          </span>
          <span className="font-mono-tech text-[9px] tracking-[0.16em] text-[#6B85AA] uppercase">
            KHOR HOUSEHOLD // MELBOURNE AU
          </span>
        </div>
      )}
    </div>
  );
};
