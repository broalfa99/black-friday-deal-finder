// The "is it really a deal?" signal. A deal is judged only on numbers this
// board can see: how far the sale price sits below the usual price, how many
// dollars that saves, and how fresh the price check is. No deal is ever
// called a real deal on a discount alone when its check is stale.

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// A check older than 7 days is stale for a sale that moves daily.
export function isFresh(deal, now = new Date()) {
  const ageMs = now.getTime() - new Date(deal.checked).getTime();
  return ageMs < 7 * 24 * 60 * 60 * 1000;
}

export function verdict(deal, now = new Date()) {
  const pct = percentOff(deal);
  const dollars = saved(deal);
  const fresh = isFresh(deal, now);
  if (!fresh) {
    return {
      level: "stale",
      label: "Older check",
      text: `Checked ${checkDate(deal)} — the price may have moved since. Verify at the store before buying.`,
    };
  }
  if (pct >= 50) {
    return {
      level: "real",
      label: "Real deal",
      text: `Half price or better (${pct}% off, $${dollars.toLocaleString("en-US")} saved). A genuine cut on the usual price.`,
    };
  }
  if (pct >= 30) {
    return {
      level: "good",
      label: "Good deal",
      text: `${pct}% off, $${dollars.toLocaleString("en-US")} saved — a solid cut, worth buying if you wanted it anyway.`,
    };
  }
  if (pct >= 15) {
    return {
      level: "fair",
      label: "Fair deal",
      text: `${pct}% off saves $${dollars.toLocaleString("en-US")}. A real discount, but not a doorbuster.`,
    };
  }
  return {
    level: "weak",
    label: "Weak deal",
    text: `Only ${pct}% off ($${dollars.toLocaleString("en-US")} saved). The price is barely below usual — check other stores first.`,
  };
}

export function checkDate(deal) {
  return new Date(deal.checked).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function checkTime(deal) {
  return new Date(deal.checked).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";
}
