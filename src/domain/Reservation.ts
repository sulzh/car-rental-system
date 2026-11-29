import { DateRange } from "./DateRange";

export class Reservation {
  constructor(
    public readonly id: string,
    public readonly carId: string,
    public readonly period: DateRange,
  ) {}
}