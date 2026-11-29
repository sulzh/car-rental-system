import { DateRange } from "./DateRange";

export class Reservation {
  constructor(
    public readonly id: string,
    public readonly carId: string,
    public readonly period: DateRange,
  ) {
    if (!id.trim()) {
      throw new Error("Reservation ID must not be empty");
    }

    if (!carId.trim()) {
      throw new Error("Car ID must not be empty");
    }
  }

  conflictsWith(carId: string, period: DateRange): boolean {
    return (
      this.carId === carId &&
      this.period.overlaps(period)
    );
  }
}