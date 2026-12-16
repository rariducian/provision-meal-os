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
          <p className="text-[12px] font-medium text-[#38BDF8] inline-flex items-center gap-1">
            <CalendarBlank size={13} weight="bold" />
            Google Calendar · Dec 17–22
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-white">
            Shop &amp; Cook Sync
          </h1>
        </div>
        <span className="text-[12px] font-medium text-[#34D399]">0 conflicts</span>
      </div>

      {/* Calendar Summary & Export Card */}
      <div className="ios-group rounded-2xl p-4 space-y-3.5">
        <p className="text-[13px] text-[#A5BCDE] leading-relaxed">
          Scanned Mann &amp; Tiffany&apos;s live calendar. Chained Shop 1 after Blackburn Square
          errands and avoided Fri Twilight Market &amp; Sat Whitehorse Carols.
        </p>

        <div className="flex items-center gap-2 text-[12px] text-[#CBD9EE] bg-white/[0.04] rounded-xl px-3 py-2.5">
          <Users size={15} className="text-[#38BDF8] shrink-0" />
          <span className="truncate">{PARTNER_EMAILS.join(' · ')}</span>
        </div>

        <button
          type="button"
          onClick={handleDownloadAll}
          className="w-full min-h-[48px] rounded-2xl bg-[#2589FF] text-[#040914] font-semibold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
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
        <h2 className="text-[12px] font-semibold tracking-wider text-[#8CA3C4] uppercase px-1">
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
              <div key={slot.id} className="ios-group rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedSlotId(isOpen ? null : slot.id)}
                  className="w-full min-h-[68px] p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          slot.kind === 'SHOP'
                            ? 'bg-[#34D399]/18 text-[#34D399]'
                            : 'bg-[#2589FF]/20 text-[#38BDF8]'
                        }`}
                      >
                        {slot.kind === 'SHOP' ? 'Shop' : 'Cook'}
                      </span>
                      <span className="text-[12px] text-[#9BB4D8]">
                        {slot.dayLabel} · {slot.timeRange}
                      </span>
                    </div>
                    <div className="text-[15px] font-semibold text-white mt-1 leading-snug">
                      {slot.title}
                    </div>
                    <div className="text-[12px] text-[#8CA3C4] mt-0.5">{slot.reason}</div>
                  </div>
                  <span className="text-[#7F97BA] pt-1 shrink-0">
                    {isOpen ? <CaretUp size={18} /> : <CaretDown size={18} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-white/[0.07] space-y-3 bg-black/20">
                    <pre className="whitespace-pre-wrap font-mono-tech text-[11px] leading-relaxed text-[#CBD9EE] bg-[#070E1B] border border-white/[0.08] rounded-xl p-3 max-h-52 overflow-y-auto">
                      {desc}
                    </pre>
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#102242] border border-[#2589FF]/50 text-[#38BDF8] font-medium text-[13px] flex items-center justify-center gap-2"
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
        <h2 className="text-[12px] font-semibold tracking-wider text-[#8CA3C4] uppercase px-1">
          Live Calendar Events Avoided
        </h2>
        <div className="ios-group rounded-2xl divide-y divide-white/[0.07]">
          {REAL_CALENDAR_BUSY.map((ev) => (
            <div key={ev.id} className="px-4 py-3">
              <div className="text-[12px] font-medium text-[#F59E0B]">
                {ev.dayLabel} · {ev.startTime}–{ev.endTime}
              </div>
              <div className="text-[14px] font-medium text-white mt-0.5">{ev.title}</div>
              <div className="text-[12px] text-[#8CA3C4] mt-0.5">{ev.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
