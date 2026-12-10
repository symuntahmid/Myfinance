/* Plain maths for the calculators. No storage, no side effects. */

const round = (n: number) => Math.round(n);

/* Monthly payment of a loan (EMI). Rate is per year, in percent. */
export function loanEmi(amount: number, ratePct: number, years: number) {
  const n = Math.max(Math.round(years * 12), 1);
  const i = Math.max(ratePct, 0) / 100 / 12;
  const emi = i === 0 ? amount / n : (amount * i * (1 + i) ** n) / ((1 + i) ** n - 1);
  const total = emi * n;

  return { emi: round(emi), total: round(total), interest: round(total - amount), months: n };
}

/* Money kept every month (DPS / savings). Deposit goes in at the start of each month. */
export function monthlySavings(deposit: number, ratePct: number, years: number, taxPct = 0) {
  const n = Math.max(Math.round(years * 12), 1);
  const i = Math.max(ratePct, 0) / 100 / 12;
  const gross = i === 0 ? deposit * n : deposit * (((1 + i) ** n - 1) / i) * (1 + i);
  const put = deposit * n;
  const tax = Math.max(gross - put, 0) * (Math.max(taxPct, 0) / 100);

  return { put: round(put), interest: round(gross - put), tax: round(tax), final: round(gross - tax) };
}

/* One lump sum in a fixed deposit. m = how many times a year interest is added. */
export function fixedDeposit(amount: number, ratePct: number, years: number, m = 4, taxPct = 0) {
  const gross = amount * (1 + Math.max(ratePct, 0) / 100 / m) ** (m * years);
  const tax = Math.max(gross - amount, 0) * (Math.max(taxPct, 0) / 100);

  return { put: round(amount), interest: round(gross - amount), tax: round(tax), final: round(gross - tax) };
}

/* How much to keep each month to reach a target. */
export function monthlyForGoal(target: number, ratePct: number, years: number) {
  const n = Math.max(Math.round(years * 12), 1);
  const i = Math.max(ratePct, 0) / 100 / 12;
  const monthly = i === 0 ? target / n : (target * i) / (((1 + i) ** n - 1) * (1 + i));

  return { monthly: round(monthly), put: round(monthly * n), interest: round(target - monthly * n) };
}


/* A trip: what it costs, in total and for each person and day. */
export function tripCost(i: {
  people: number;
  days: number;
  rooms: number;
  fare: number; // return ticket, each person
  room: number; // one room, one night
  food: number; // each person, each day
  local: number; // the whole group, each day
  fun: number; // tickets and activities, each person
  other: number; // shopping, gifts, anything else
  bufferPct: number;
}) {
  const people = Math.max(Math.round(i.people), 1);
  const days = Math.max(Math.round(i.days), 1);
  const nights = Math.max(days - 1, 0);

  const parts = {
    transport: i.fare * people,
    stay: i.room * Math.max(Math.round(i.rooms), 1) * nights,
    food: i.food * people * days,
    local: i.local * days,
    fun: i.fun * people + i.other,
  };

  const sub = Object.values(parts).reduce((a, b) => a + b, 0);
  const buffer = sub * (Math.max(i.bufferPct, 0) / 100);
  const total = sub + buffer;

  return {
    parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, round(v)])) as typeof parts,
    buffer: round(buffer),
    total: round(total),
    perPerson: round(total / people),
    perDay: round(total / days),
  };
}
