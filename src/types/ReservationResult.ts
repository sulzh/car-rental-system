import type { Reservation } from "../domain/Reservation";

export type ReservationResult =
  | {
      success: true;
      reservation: Reservation;
    }
  | {
      success: false;
      reason: "NO_CAR_AVAILABLE";
    };
