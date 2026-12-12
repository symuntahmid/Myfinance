/* Trip split: friends spend from their own pockets during a trip,
   and at the end the app works out who pays whom. Saved on this phone only. */

export type Person = { id: string; name: string };

export type TripExpense = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string; // emoji key from CATEGORIES
  amount: number;
  paidBy: string; // person id
  among: string[]; // person ids who share it
};

export type Settlement = { id: string; date: string; from: string; to: string; amount: number };

export type Trip = {
  id: string;
  name: string;
  people: Person[];
  budget: number; // 0 = none
  expenses: TripExpense[];
  settlements: Settlement[];
  createdAt: string;
};

const KEY = "myfinance-trip-split";
const EVENT = "tripSplitUpdated";

export const CATEGORIES = [
  { id: "food", emoji: "🍽️", en: "Food", bn: "খাবার" },
  { id: "stay", emoji: "🏨", en: "Stay", bn: "থাকা" },
  { id: "travel", emoji: "🚌", en: "Travel", bn: "যাতায়াত" },
  { id: "tickets", emoji: "🎟️", en: "Tickets", bn: "টিকিট" },
  { id: "shop", emoji: "🛍️", en: "Shopping", bn: "কেনাকাটা" },
  { id: "other", emoji: "🧾", en: "Other", bn: "অন্যান্য" },
] as const;

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function getTrips(): Trip[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");

    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function save(trips: Trip[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(trips));
  } catch {
    /* storage full or blocked */
  }

  window.dispatchEvent(new Event(EVENT));
}

export const TRIP_EVENT = EVENT;

export function createTrip(name: string, people: string[], budget: number): Trip {
  const trip: Trip = {
    id: uid(),
    name: name.trim() || "Trip",
    people: people.map((n) => n.trim()).filter(Boolean).map((n) => ({ id: uid(), name: n })),
    budget: Math.max(budget, 0),
    expenses: [],
    settlements: [],
    createdAt: new Date().toISOString().slice(0, 10),
  };

  save([trip, ...getTrips()]);

  return trip;
}

export function updateTrip(id: string, change: (t: Trip) => Trip) {
  save(getTrips().map((t) => (t.id === id ? change(t) : t)));
}

export function deleteTrip(id: string) {
  save(getTrips().filter((t) => t.id !== id));
}

export const newId = uid;

/* ---------- the maths ---------- */

export type Standing = { id: string; paid: number; share: number; net: number };

/* net > 0: the group owes this person. net < 0: this person owes the group. */
export function standings(trip: Trip): Standing[] {
  const map = new Map<string, Standing>(trip.people.map((p) => [p.id, { id: p.id, paid: 0, share: 0, net: 0 }]));

  trip.expenses.forEach((e) => {
    const payer = map.get(e.paidBy);
    const among = e.among.filter((id) => map.has(id));

    if (payer) payer.paid += e.amount;

    among.forEach((id) => {
      map.get(id)!.share += e.amount / Math.max(among.length, 1);
    });
  });

  const list = [...map.values()];

  list.forEach((s) => {
    s.net = s.paid - s.share;
  });

  trip.settlements.forEach((x) => {
    const from = map.get(x.from);
    const to = map.get(x.to);

    if (from) from.net += x.amount;
    if (to) to.net -= x.amount;
  });

  // whole taka, with the leftover coin given to whoever has the biggest balance
  const rounded = list.map((s) => ({ ...s, paid: Math.round(s.paid), share: Math.round(s.share), net: Math.round(s.net) }));
  const drift = rounded.reduce((sum, s) => sum + s.net, 0);

  if (drift !== 0 && rounded.length > 0) {
    const big = rounded.reduce((a, b) => (Math.abs(b.net) > Math.abs(a.net) ? b : a));

    big.net -= drift;
  }

  return rounded;
}

export type Transfer = { from: string; to: string; amount: number };

/* The fewest payments that settle everyone. */
export function transfers(list: Standing[]): Transfer[] {
  const owe = list.filter((s) => s.net < 0).map((s) => ({ id: s.id, left: -s.net })).sort((a, b) => b.left - a.left);
  const get = list.filter((s) => s.net > 0).map((s) => ({ id: s.id, left: s.net })).sort((a, b) => b.left - a.left);
  const out: Transfer[] = [];

  let i = 0;
  let j = 0;

  while (i < owe.length && j < get.length) {
    const amount = Math.min(owe[i].left, get[j].left);

    if (amount > 0) out.push({ from: owe[i].id, to: get[j].id, amount });

    owe[i].left -= amount;
    get[j].left -= amount;

    if (owe[i].left <= 0) i += 1;
    if (get[j].left <= 0) j += 1;
  }

  return out;
}
