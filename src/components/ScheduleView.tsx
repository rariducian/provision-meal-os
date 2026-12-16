import React, { useState } from 'react';
import {
  CalendarBlank,
  DownloadSimple,
  Users,
  CaretDown,
  CaretUp,
  ArrowSquareOut,
  CheckCircle,
} from '@phosphor-icons/react';
import {
  buildPlannedSlots,
  PARTNER_EMAILS,
  REAL_CALENDAR_BUSY,
  Recipe,
} from '../data/mealData';
import {
  buildGoogleCalendarUrl,
  buildSlotDescription,
  downloadIcs,
  generateIcsFile,
} from '../utils/ics';

interface ScheduleViewProps {
  approvedRecipes: Recipe[];
  twistEnabled: Record<string, boolean>;
  dayShift: number;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  approvedRecipes,
  twistEnabled,
  dayShift,
}) => {
  const [expandedSlotId, setExpandedSlotId] = useState<string | null>('slot-cook-1');
  const [exported, setExported] = useState(false);

  const slots = buildPlannedSlots(approvedRecipes, dayShift);
  const recipesById: Record<string, Recipe> = {};
  approvedRecipes.forEach((r) => {
    recipesById[r.id] = r;
  });

  const waveItemsMap: Record<1 | 2, string[]> = { 1: [], 2: [] };
  approvedRecipes.forEach((r) => {
    r.ingredients.forEach((i) => {
      waveItemsMap[i.shopWave].push(`${i.name} (${i.quantity}) — ${i.store}`);
    });
  });

  const handleDownloadAll = () => {
    const ics = generateIcsFile(slots, recipesById, twistEnabled, waveItemsMap);
    downloadIcs('provision-khor-meal-plan-dec17.ics', ics);
    setExported(true);
    setTimeout(() => setExported(false), 2600);
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-end justify-between px-0.5">
        <div>
          <p className="font-mono-tech text-[11px] text-[#5C6455] uppercase inline-flex items-center gap-1">
            <CalendarBlank size={13} weight="bold" className="text-[#111111]" />
            GOOGLE CALENDAR · DEC 17–22
          </p>
          <h1 className="font-editorial text-[32px] font-extrabold leading-none tracking-tight text-[#111111] uppercase mt-0.5">
            SHOP &amp; COOK SYNC
          </h1>
        </div>
        <span className="tokyo-sticker px-2.5 py-1 rounded-md font-mono-tech text-[11px] font-semibold">
          0 CONFLICTS
        </span>
      </div>

      {/* Calendar Summary & Export Card */}
      <div className="tokyo-card rounded-[18px] p-4 space-y-3.5">
        <p className="text-[13px] text-[#4A4F45] leading-relaxed">
          Scanned Mann &amp; Tiffany&apos;s live calendar. Chained Shop 1 after Blackburn Square
          errands and avoided Fri Twilight Market &amp; Sat Whitehorse Carols.
        </p>

        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#111111] bg-[#F7F6F2] border border-[#111111]/15 rounded-xl px-3 py-2.5">
          <Users size={15} className="text-[#111111] shrink-0" />
          <span className="truncate">{PARTNER_EMAILS.join(' · ')}</span>
        </div>

        <button
          type="button"
          onClick={handleDownloadAll}
          className="w-full min-h-[48px] rounded-full bg-[#111111] text-[#D4FF00] font-editorial font-bold text-[16px] tracking-wider uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
        >
          {exported ? (
            <>
              <CheckCircle size={18} weight="bold" />
              Calendar Invite Pack Downloaded
            </>
          ) : (
            <>
              <DownloadSimple size={18} weight="bold" />
              Export All Shop + Cook Invites (.ics)
            </>
          )}
        </button>
      </div>

      {/* Auto-Slotted Invites */}
      <div className="space-y-2.5">
        <h2 className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#5C6455] uppercase px-0.5">
          Proposed Calendar Events ({slots.length})
        </h2>

        <div className="space-y-2.5">
          {slots.map((slot) => {
            const recipe = slot.mealId ? recipesById[slot.mealId] : undefined;
            const useTwist = slot.mealId ? Boolean(twistEnabled[slot.mealId]) : false;
            const waveItems = slot.shopWave ? waveItemsMap[slot.shopWave] : [];
            const isOpen = expandedSlotId === slot.id;
            const desc = buildSlotDescription(slot, recipe, useTwist, waveItems);
            const gcalUrl = buildGoogleCalendarUrl(slot, recipe, useTwist, waveItems);

            return (
              <div key={slot.id} className="tokyo-card rounded-[18px] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedSlotId(isOpen ? null : slot.id)}
                  className="w-full min-h-[68px] p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-mono-tech text-[10px] font-bold uppercase ${
                          slot.kind === 'SHOP'
                            ? 'bg-[#D4FF00] text-[#111111] border border-[#111111]'
                            : 'bg-[#111111] text-white'
                        }`}
                      >
                        {slot.kind}
                      </span>
                      <span className="font-mono-tech text-[11px] text-[#5C6455]">
                        {slot.dayLabel} · {slot.timeRange}
                      </span>
                    </div>
                    <div className="font-editorial text-[19px] font-bold text-[#111111] uppercase mt-1 leading-tight">
                      {slot.title}
                    </div>
                    <div className="text-[12px] text-[#5C6455] mt-0.5">{slot.reason}</div>
                  </div>
                  <span className="text-[#111111] pt-1 shrink-0">
                    {isOpen ? <CaretUp size={18} /> : <CaretDown size={18} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#111111]/12 space-y-3 bg-[#F7F6F2]">
                    <pre className="whitespace-pre-wrap font-mono-tech text-[11px] leading-relaxed text-[#111111] bg-white border border-[#111111]/15 rounded-xl p-3 max-h-52 overflow-y-auto">
                      {desc}
                    </pre>
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full min-h-[44px] px-4 rounded-full bg-white border-[1.5px] border-[#111111] text-[#111111] font-semibold text-[13px] flex items-center justify-center gap-2"
                    >
                      Open in Google Calendar
                      <ArrowSquareOut size={15} />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detected Busy Windows */}
      <div className="space-y-2.5">
        <h2 className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#5C6455] uppercase px-0.5">
          Live Calendar Events Avoided
        </h2>
        <div className="tokyo-group rounded-[18px] divide-y divide-[#111111]/10">
          {REAL_CALENDAR_BUSY.map((ev) => (
            <div key={ev.id} className="px-4 py-3">
              <div className="font-mono-tech text-[11px] font-semibold text-[#111111]">
                {ev.dayLabel} · {ev.startTime}–{ev.endTime}
              </div>
              <div className="text-[14px] font-semibold text-[#111111] mt-0.5">{ev.title}</div>
              <div className="text-[12px] text-[#5C6455] mt-0.5">{ev.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
