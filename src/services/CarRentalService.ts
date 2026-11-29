import { randomUUID } from "node:crypto";
import { Car } from "../domain/Car";
import { Reservation } from "../domain/Reservation";
import { DateRange } from "../domain/DateRange";
import type { ReservationRequest } from "../types/ReservationRequest";
import type { ReservationResult } from "../types/ReservationResult";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export class CarRentalService {
  private readonly cars: Car[];
  private readonly reservations: Reservation[] = [];

  constructor(cars: Car[]) {
    const uniqueIds = new Set(cars.map((car) => car.id));

    if (uniqueIds.size !== cars.length) {
      throw new Error("Car IDs must be unique");
    }

    this.cars = [...cars];
  }

  private isCarAvailable(car: Car, period: DateRange): boolean {
    return !this.reservations.some(
      (reservation) => reservation.conflictsWith(car.id, period),
    );
  }

  reserve(request: ReservationRequest): ReservationResult {
    if (!Number.isInteger(request.days) || request.days <= 0) {
      throw new Error("Days must be a positive integer");
    }

    const period = new DateRange(
      request.startDate,
      new Date(request.startDate.getTime() + request.days * MILLISECONDS_PER_DAY),
    );
    const car = this.cars.find(
      (car) => car.type === request.carType && this.isCarAvailable(car, period),
    );

    if (!car) {
      return { success: false, reason: "NO_CAR_AVAILABLE" };
    }

    const reservation = new Reservation(
      randomUUID(),
      car.id,
      period,
    );
    this.reservations.push(reservation);

    return { success: true, reservation };
  }
}
