// AETHER — single source of truth. Update here after each sync; both pages read it.

// Confirmed balance + when it was read off the app. Page estimates "now" from drift.
const ANCHOR = {
  balance: 45076.51,   // verified 4 Dec 22:00 — app reading after the 10 620 Friday top-up
  atISO: "2026-12-04T22:00:00+01:00"
};
const RATE = 0.0275;       // 2.75 % p.a. net
// Weekly influx is DATED, not a single constant: the Friday amount changed on
// 18 Sep 2026 (1 500 + 1 000, was 2 × 1 000) and again on 4 Dec 2026
// (6 250 + 4 370), and the two units no longer put in
// the same share — so unit shares are not equal by construction any more and
// ownership is tracked off-page. Each entry = "from this Friday on, the top-up is X".
// Keep it sorted oldest → newest.
const WEEKLY_SCHEDULE = [
  { from: "2026-03-14", amount: 2000 },
  { from: "2026-09-18", amount: 2500 },
  { from: "2026-12-04", amount: 10620 }
];
// Amount in force at instant t — used per-Friday so a re-anchor to any earlier
// date still credits the historically correct figure.
//
// Compared on the LOCAL calendar date, not as a UTC instant. The two callers
// build their Fridays differently — liveNow() steps on local midnights, the
// chart on UTC midnights — so a UTC comparison put the same Friday on opposite
// sides of a schedule change and the headline and the chart disagreed by the
// step size (500 AU on 18 Sep 2026). Both agree on what calendar day it is.
const localDateKey = t => {
  const d = new Date(t), p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const weeklyInAt = t => {
  const key = localDateKey(t);              // ISO dates compare correctly as strings
  let a = WEEKLY_SCHEDULE[0].amount;
  for (const w of WEEKLY_SCHEDULE) { if (w.from <= key) a = w.amount; else break; }
  return a;
};
const WEEKLY_IN = weeklyInAt(Date.now());  // rate in force today, for labels (a future entry only shows once it starts)
const WINDOW_DAYS = 90;    // balance chart: rolling window length

// FLUX — notable capital movements, newest first. Positive = influx (in),
// negative = efflux (out). Routine weekly top-ups between are omitted (they're
// summarised by the influx stat); daily interest is the drift stat.
const FLUX = [
  { date: "03 Dec 2026", amount:  1500 },      // insurer contribution returned to the reserve
  { date: "23 Nov 2026", amount: -12326.99 },  // shared costs reimbursed (one transfer)
  { date: "17 Sep 2026", amount: -9431.24 },   // Vega — discharged in full (2 reimbursements)
  { date: "11 Sep 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "09 Sep 2026", amount:  2000 },      // weekly top-up — Friday 4 Sep was missed, swept today
  { date: "28 Aug 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "21 Aug 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "14 Aug 2026", amount:  2000 },      // weekly top-up (2 × 1 000) — first sweep via the new feeder
  { date: "11 Aug 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "01 Aug 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "27 Jul 2026", amount: -3267.32 },   // Rigel — on-ground remainder discharged
  { date: "24 Jul 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "17 Jul 2026", amount:  2000 },      // weekly top-up (2 × 1 000)
  { date: "16 Jul 2026", amount: -39682.21 },  // Antares — flight charged
  { date: "15 Jul 2026", amount:  4000 },      // extra influx (2 × 2 000)
  { date: "12 Jul 2026", amount: -8181.83 },   // Altair — Sun on-ground
  { date: "12 Jul 2026", amount:  -594.11 },   // Altair — ground transfer
  { date: "11 Jul 2026", amount:  2000 },
  { date: "11 Jul 2026", amount: -4771.72 },   // Altair — Sat on-ground
  { date: "03 Jul 2026", amount:  2000 },
  { date: "03 Jul 2026", amount: -1570.57 },   // Altair — lodging, Sat night
  { date: "02 Jul 2026", amount: -2776.12 },   // Altair — flight
  { date: "26 Jun 2026", amount:  2000 },
  { date: "20 Jun 2026", amount:  2000 },
  { date: "19 Jun 2026", amount:  2000 },
  { date: "12 Jun 2026", amount:  -9042 },     // Rigel — accommodation charged
  { date: "31 Mar 2026", amount: 27000 },   // injection
  { date: "14 Mar 2026", amount: 40000 }    // opening (2 × 20 000)
];

// BALANCE — real readings off the app, oldest → newest, for the chart.
// Gaps (e.g. Apr→Jun) draw as straight segments; no readings exist there.
const BALANCE = [
  { d: "2026-03-14", v: 40000.00 },   // opening, 2 × 20 000
  { d: "2026-03-17", v: 40009.18 },
  { d: "2026-04-02", v: 67060.28 },   // after the +27 000 injection (31 Mar)
  { d: "2026-06-20", v: 71455.71 },   // weekly influx + drift
  { d: "2026-07-02", v: 70751.02 },   // after the −2 776 efflux
  { d: "2026-07-03", v: 72756.33 },   // +2 000
  { d: "2026-07-11", v: 74800.25 },   // +2 000
  { d: "2026-07-15", v: 78822.21 },   // +4 000 influx
  { d: "2026-07-17", v: 14215.95 },   // all trips discharged — real reading
  { d: "2026-07-24", v: 16215.95 },   // +2 000 weekly top-up
  { d: "2026-07-27", v: 12959.87 },   // Rigel remainder discharged — real reading
  { d: "2026-08-01", v: 14959.87 },   // +2 000 weekly top-up
  { d: "2026-08-11", v: 16975.79 },   // +2 000 top-up + drift — verified reading
  { d: "2026-09-09", v: 25021.46 },   // RECONSTRUCTED: anchor + 4 × 2 000 + 29 d drift; user read "~25k" off the app
  { d: "2026-09-17", v: 17605.46 },   // after the Vega discharge — real reading, 20:32
  { d: "2026-11-23", v: 30429.94 },   // real reading, 21:37, after the −12 326,99 reimbursement
  { d: "2026-12-03", v: 34453.63 },   // RECONSTRUCTED: 23 Nov + 2 500 top-up + drift, then +1 500 influx
  { d: "2026-12-04", v: 45076.51 }    // real reading, 22:00, after the +10 620 top-up
];

// DISCHARGE LOG — trips paid from the reserve; the amount is what the reserve
// discharged for each. Trips settled elsewhere aren't listed.
// items = the pocket discharges that funded the burn. category is a coded bucket
// (thrust | berth | galley | survey | aux). total should equal their sum.
const LOG = [
  {
    // discharged 17 Sep 2026 from the reserve, as two reimbursements: 6 246,24 + 3 185,00.
    name: "Vega", dates: "5 – 8 Sep 2026", total: 9431.24, per: 4715.62, days: 4,
    items: [
      { date: "05 Sep 2026", category: "berth",  amount: 1300 },
      { date: "08 Sep 2026", category: "thrust", amount: 2202.70 },
      { date: "08 Sep 2026", category: "galley", amount: 5559.54 },
      { date: "04 Sep 2026", category: "aux",    amount:  369 }
    ]
  },
  {
    name: "Antares", dates: "17 Oct – 8 Nov 2026", total: 39682.21, per: 19841.11, days: 23,
    items: [
      { date: "16 Jul 2026", category: "thrust", amount: 39682.21 }
    ]
  },
  {
    name: "Rigel", dates: "25 – 27 Jul 2026", total: 12309.32, per: 6154.66, days: 3,
    items: [
      { date: "12 Jun 2026", category: "berth",  amount: 9042 },
      { date: "25 Jul 2026", category: "galley", amount: 1397.32 },
      { date: "25 Jul 2026", category: "galley", amount:  600 },
      { date: "25 Jul 2026", category: "aux",    amount: 1000 },
      { date: "27 Jul 2026", category: "galley", amount:  270 }
    ]
  },
  {
    name: "Altair", dates: "10 – 12 Jul 2026", total: 14093.73, per: 7046.87, days: 3,
    items: [
      { date: "11 Jul 2026", category: "berth",  amount: 1570.57 },
      { date: "11 Jul 2026", category: "galley", amount: 7223.16 },
      { date: "02 Jul 2026", category: "thrust", amount: 2776.12 },
      { date: "11 Jul 2026", category: "thrust", amount: 1168.24 },
      { date: "12 Jul 2026", category: "thrust", amount:  594.11 },
      { date: "12 Jul 2026", category: "aux",    amount:  202.61 },
      { date: "11 Jul 2026", category: "survey", amount:  558.92 }
    ]
  }
];

// CARGO HOLD — goods paid from the reserve that are not trips: no dates span, no
// per-day burn, no polar profile. Shown in their own list on the manifest; they still
// count in "discharged to date". per = what each unit's share was.
const CARGO = [
  { name: "Cargo", date: "12 Jul 2026", total: 3800.62, per: 1900.31 }   // goods, split out of the trip log
];

// ---- derived (shared) ----
const cz  = n => n.toLocaleString("cs-CZ", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const cz2 = n => n.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// money: show cents only when the amount actually has a fractional part
const czMoney = n => Number.isInteger(n) ? cz(n) : cz2(n);

// one flux row — shared by manifest (latest 3) and flux.html (all)
const fluxRow = f => {
  const inflow = f.amount >= 0;
  return `
  <div class="row">
    <div>
      <div class="name">${inflow ? "influx" : "efflux"}</div>
      <div class="dates">${f.date}</div>
    </div>
    <div class="amt tnum ${inflow ? "in" : "out"}">${inflow ? "+" : "−"}${czMoney(Math.abs(f.amount))} AU</div>
  </div>`;
};
// interest simulation — daily rate from the 2.75 % p.a., compounded from the
// anchor. An approximation (the provider's exact day-count/accrual differs slightly).
const dayRate     = RATE / 365;
const anchorDate  = new Date(ANCHOR.atISO);
const driftPerDay = ANCHOR.balance * dayRate;     // ≈ interest/day at the current balance
// Scheduled Fridays between two instants — the standing +2 000 lands every Friday,
// so the estimate credits them instead of drifting 2 000 further behind each week.
// Steps on calendar midnights, not on offsets from the anchor's clock time — otherwise
// an anchor taken at 21:35 would only credit a Friday top-up after 21:35 that Friday.
const weeklyTopUps = (fromMs, toMs) => {
  const DAY = 86400000, out = [], f = new Date(fromMs);
  let t = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1).getTime();
  for (; t <= toMs; t += DAY) if (new Date(t).getDay() === 5) out.push(t);
  return out;
};
// live estimate — recomputed on each call so the balance ticks up as interest accrues,
// plus each Friday top-up that has already landed, compounded for its remaining days
const liveNow = () => {
  const now = Date.now(), start = anchorDate.getTime();
  const elapsed = Math.max(0, (now - start) / 86400000);
  let v = ANCHOR.balance * Math.pow(1 + dayRate, elapsed);
  for (const t of weeklyTopUps(start, now)) v += weeklyInAt(t) * Math.pow(1 + dayRate, (now - t) / 86400000);
  return v;
};
const shortDate = anchorDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
