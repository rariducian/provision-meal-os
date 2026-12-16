import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex items-center gap-1.5">
        <span
          className={`font-editorial font-extrabold tracking-tight uppercase leading-none text-[#111111] ${
            compact ? 'text-[24px]' : 'text-[34px]'
          }`}
        >
          PROVISION
        </span>
        <span className="tokyo-sticker px-1.5 py-0.5 rounded-[5px] font-mono-tech text-[10px] font-semibold tracking-wider uppercase -rotate-2">
          WK 51
        </span>
      </div>
      {!compact && (
        <div className="hidden sm:flex flex-col leading-tight border-l border-[#111111]/25 pl-2.5">
          <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#111111] uppercase font-medium">
            TOKYO CONVENIENCE EDITORIAL
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.1em] text-[#5C6455] uppercase">
            KHOR HOUSEHOLD // MELBOURNE AU
          </span>
        </div>
      )}
    </div>
  );
};
