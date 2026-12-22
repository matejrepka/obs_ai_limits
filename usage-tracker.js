class UsageTracker {
  constructor() {
    this.reset();
  }

  reset() {
    this.fiveHourRemaining = null;
    this.weeklyRemaining = null;
    this.previousFiveHour = null;
    this.sessionUsed = 0;
    this.updatedAt = null;
  }

  update(fiveHourRemaining, weeklyRemaining) {
    const fiveHour = normalisePercentage(fiveHourRemaining);
    const weekly = normalisePercentage(weeklyRemaining);

    if (this.previousFiveHour !== null && fiveHour <= this.previousFiveHour) {
      this.sessionUsed += this.previousFiveHour - fiveHour;
    }

    this.previousFiveHour = fiveHour;
    this.fiveHourRemaining = fiveHour;
    this.weeklyRemaining = weekly;
    this.updatedAt = new Date().toISOString();

    return this.snapshot();
  }

  snapshot() {
    return {
      fiveHourRemaining: this.fiveHourRemaining,
      weeklyRemaining: this.weeklyRemaining,
      sessionUsed: round(this.sessionUsed),
      updatedAt: this.updatedAt,
      connected: this.updatedAt !== null
    };
  }
}

function normalisePercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 100) {
    throw new RangeError("Usage values must be numbers from 0 to 100.");
  }
  return round(number);
}

function round(value) {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

module.exports = { UsageTracker, normalisePercentage };
