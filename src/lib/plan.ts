/** Dates here are plain YYYY-MM-DD strings, so a time zone can never move a deadline by a day. */

export function todayInLusaka(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lusaka" }).format(now);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`)
  );
}

export function countdown(today: string, date: string): string {
  const d = daysBetween(today, date);
  if (d < 0) return "Closed";
  if (d === 0) return "Today";
  return d === 1 ? "1 day left" : `${d} days left`;
}

export interface PlanStep {
  when: string;
  task: string;
}

/** Spreads what is left over the days that remain, and always leaves the last day free. */
export function buildPlan(opts: {
  today: string;
  closesOn: string | null;
  interviewOn: string | null;
  submitted: boolean;
  remaining: string[];
}): PlanStep[] {
  const { today, closesOn, interviewOn, submitted, remaining } = opts;

  if (submitted) {
    if (!interviewOn || interviewOn < today) {
      return [{ when: "Every day", task: "Answer two questions aloud and take one timed test." }];
    }
    const days = daysBetween(today, interviewOn);
    if (days === 0) return [{ when: "Today", task: "Your interview. Arrive or log in 15 minutes early." }];
    const steps: PlanStep[] = [];
    if (days >= 3) steps.push({ when: `Until ${formatDate(addDays(interviewOn, -2))}`, task: "Answer three questions aloud each day. Start with the ones you marked hard." });
    if (days >= 2) steps.push({ when: formatDate(addDays(interviewOn, -1)), task: "Do one full mock interview. Choose two questions to ask them." });
    else steps.push({ when: "Today", task: "Do one full mock interview. Choose two questions to ask them." });
    steps.push({ when: formatDate(interviewOn), task: "Interview day. Arrive or log in 15 minutes early." });
    return steps;
  }

  if (!closesOn) return remaining.map((task) => ({ when: "Next", task }));
  const days = daysBetween(today, closesOn);
  if (days < 0) return [{ when: "Closed", task: "The closing date has passed. Check the advert for a new one." }];
  if (days === 0) return [...remaining, "Submit the form"].map((task) => ({ when: "Today", task }));

  const submitOn = addDays(closesOn, -1);
  const slots = Math.max(1, daysBetween(today, submitOn));
  const steps = remaining.map((task, i) => ({
    when: formatDate(addDays(today, Math.min(slots - 1, Math.floor((i * slots) / remaining.length)))),
    task,
  }));
  steps.push({ when: formatDate(submitOn), task: "Submit the form, one day early, and save the confirmation." });
  return steps;
}
