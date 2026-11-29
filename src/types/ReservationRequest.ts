import type { CarType } from "../domain/CarType";

export interface ReservationRequest {
  carType: CarType;
  startDate: Date;
  days: number;
}
