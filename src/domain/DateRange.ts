export class DateRange {
  private readonly startTimestamp: number;
  private readonly endTimestamp: number;

  constructor(
    start: Date,
    end: Date,
  ) {
    const startTimestamp = start.getTime();
    const endTimestamp = end.getTime();
    
    if (
      Number.isNaN(startTimestamp) ||
      Number.isNaN(endTimestamp)
    ) {
      throw new Error("Invalid date");
    }

    if (startTimestamp >= endTimestamp) {
      throw new Error("Start date must be before end date");
    }

    this.startTimestamp = startTimestamp;
    this.endTimestamp = endTimestamp;
  }

  get start(): Date {
    return new Date(this.startTimestamp);
  }

  get end(): Date {
    return new Date(this.endTimestamp);
  }

  overlaps(other: DateRange): boolean {
    return this.startTimestamp < other.endTimestamp && this.endTimestamp > other.startTimestamp;
  }
};