import { PlannedSlot, Recipe } from '../data/mealData';

function toIcsUtc(isoWithOffset: string): string {
  const d = new Date(isoWithOffset);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function buildSlotDescription(
  slot: PlannedSlot,
  recipe: Recipe | undefined,
  useTwist: boolean,
  waveItems: string[]
): string {
  if (slot.kind === 'SHOP') {
    const list =
      waveItems.length > 0
        ? waveItems.map((i) => `- ${i}`).join('\n')
        : '- Approve meals in PROVISION to populate list';
    return [
      `PROVISION // COGNITIVE MEAL SYSTEMS`,
      `Window reason: ${slot.reason}`,
      '',
      `SHOPPING LIST (WAVE 0${slot.shopWave}):`,
      list,
      '',
      `Invited: ${slot.attendees.join(', ')}`,
    ].join('\n');
  }

  if (!recipe) {
    return `PROVISION // ${slot.reason}`;
  }

  const steps = [...recipe.steps];
  if (useTwist) {
    steps.push(`TWIST FINISH (${recipe.twist.title}): ${recipe.twist.finishStep}`);
  }

  return [
    `PROVISION // ${recipe.title} (${recipe.appliance})`,
    `Source: ${recipe.sourceName} (${recipe.sourceUrl})`,
    `Active Prep: ${recipe.activeMinutes} min | Total: ${recipe.totalMinutes} min | Batch: ${recipe.batchDays} days`,
    `Macros: ${recipe.macros.proteinG}g Protein | ${recipe.macros.fibreG}g Fibre | ${recipe.macros.sodiumMg}mg Sodium`,
    '',
    `NAOMI (12M+) SPLIT PROTOCOL:`,
    recipe.babyProtocol.instruction,
    `Serve: ${recipe.babyProtocol.servingStyle}`,
    '',
    `STEP-BY-STEP INSTRUCTIONS:`,
    ...steps,
    '',
    useTwist ? `TWIST EXTRA: ${recipe.twist.extraIngredient}` : '',
    `Invited: ${slot.attendees.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function generateIcsFile(
  slots: PlannedSlot[],
  recipesById: Record<string, Recipe>,
  twistEnabled: Record<string, boolean>,
  waveItemsMap: Record<1 | 2, string[]>
): string {
  const nowStamp = toIcsUtc(new Date().toISOString());
  const events = slots.map((slot) => {
    const recipe = slot.mealId ? recipesById[slot.mealId] : undefined;
    const useTwist = slot.mealId ? Boolean(twistEnabled[slot.mealId]) : false;
    const waveItems = slot.shopWave ? waveItemsMap[slot.shopWave] : [];
    const desc = buildSlotDescription(slot, recipe, useTwist, waveItems);

    const attendeeLines = slot.attendees.map(
      (email) => `ATTENDEE;CN=${email};RSVP=TRUE:mailto:${email}`
    );

    return [
      'BEGIN:VEVENT',
      `UID:${slot.id}@provision.khor.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsUtc(slot.startIso)}`,
      `DTEND:${toIcsUtc(slot.endIso)}`,
      `SUMMARY:${escapeIcs(slot.title)}`,
      `LOCATION:${escapeIcs(slot.location)}`,
      `DESCRIPTION:${escapeIcs(desc)}`,
      ...attendeeLines,
      'END:VEVENT',
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PROVISION//Cognitive Meal Systems v2.4//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildGoogleCalendarUrl(
  slot: PlannedSlot,
  recipe: Recipe | undefined,
  useTwist: boolean,
  waveItems: string[]
): string {
  const desc = buildSlotDescription(slot, recipe, useTwist, waveItems);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: slot.title,
    dates: `${toIcsUtc(slot.startIso)}/${toIcsUtc(slot.endIso)}`,
    location: slot.location,
    details: desc,
    add: slot.attendees.join(','),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcs(filename: string, icsContent: string): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
