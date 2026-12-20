// A slot is keyed by field, never by display order. Pre-filled fields start
// checked. A series of keystrokes yields one slip when the user pauses.
export function checklist({
  step,
  judge,
  me,
  name,
  count,
  plays,
  people,
  host,
  edges,
  stuck,
  budget,
  date,
  giftError,
}) {
  const slot = (id, value, ready = !!String(value).trim()) => ({
    id,
    value,
    ready,
  });
  if (step === 0)
    return [
      slot("host", me),
      slot("title", name),
      slot("count", count, count >= 3),
    ];
  if (step === 1)
    return (judge ? [host, ...people] : people).flatMap((p) => [
      slot(p.id, p.name),
      judge
        ? slot(p.id + "-wish", p.wish)
        : slot(
            p.id + "-contact",
            p.email,
            /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email.trim()),
          ),
    ]);
  if (step === 2)
    return [
      slot("players", count),
      slot("rules", JSON.stringify(edges), !stuck),
      slot("match", !stuck, !stuck),
    ];
  if (step === 3)
    return [
      slot("budget", budget, Number.isSafeInteger(+budget) && +budget > 0),
      slot("date", date, !!date),
    ];
  return [me, count, !stuck, !giftError, true].map((value, i) =>
    slot(i, value, !!value || (!plays && !i)),
  );
}

export function newDesk() {
  return {
    pending: new Map(),
    step: -1,
    slots: [],
    active: null,
    lastEdit: -Infinity,
  };
}

export function updateDesk(desk, step, slots, now, reduced) {
  if (step !== desk.step || reduced) {
    desk.pending.clear();
    desk.active = null;
    desk.lastEdit = -Infinity;
    desk.page = 0;
  } else {
    const previous = new Map(desk.slots.map((s) => [s.id, s.value]));
    const valid = new Set(slots.filter((s) => s.ready).map((s) => s.id));
    for (const key of desk.pending.keys())
      if (!valid.has(key)) desk.pending.delete(key);
    if (desk.active && !valid.has(desk.active.id)) desk.active = null;
    for (const slot of slots) {
      if (previous.get(slot.id) === slot.value) continue;
      desk.lastEdit = now;
      if (desk.active?.id === slot.id) desk.active = null;
      if (slot.ready) desk.pending.set(slot.id, now + (step === 2 ? 120 : 480));
    }
  }
  desk.step = step;
  desk.slots = slots;
}

export function readDesk(desk, now) {
  const duration = 1220;
  if (desk.active && now - desk.active.started >= duration) desk.active = null;
  if (!desk.active) {
    const ready = [...desk.pending].filter(([, at]) => at <= now);
    if (ready.length) {
      // Simultaneous changes (e.g. a roster shuffle) share one delivery.
      const [id, at] = ready[0];
      for (const [key, t] of ready) if (t === at) desk.pending.delete(key);
      desk.active = { id, started: now };
    }
  }
  const p = desk.active
    ? Math.max(0.001, (now - desk.active.started) / duration)
    : 0;
  const index = desk.slots.findIndex((s) => s.id === desk.active?.id);
  if (index >= 0) desk.page = Math.floor(index / 10);
  if (desk.page * 10 >= desk.slots.length) desk.page = 0;
  const visible = desk.slots.slice(desk.page * 10, desk.page * 10 + 10);
  return {
    handing: p,
    writing: !p && now - desk.lastEdit < 480,
    target: Math.max(0, index % 10),
    ticks: visible.map(
      (s) =>
        s.ready &&
        !desk.pending.has(s.id) &&
        (s.id !== desk.active?.id || p >= 0.73),
    ),
  };
}
