import { describe, expect, test } from "vitest";
import { Reservation } from "../src/domain/Reservation";
import { DateRange } from "../src/domain/DateRange";

describe("Reservation", () => {
  const period = new DateRange(
    new Date("2026-11-01T10:00:00Z"),
    new Date("2026-11-05T10:00:00Z"),
  );

  describe("constructor", () => {
    test("creates a reservation with the given properties", () => {
      const reservation = new Reservation(
        "res-001",
        "car-001",
        period,
      );

      expect(reservation.id).toBe("res-001");
      expect(reservation.carId).toBe("car-001");
      expect(reservation.period).toBe(period);
    });

    test.each(["", " "])("rejects invalid reservation ID: %j", (id) => {
      expect(
        () => new Reservation(id, "car-001", period),
      ).toThrow("Reservation ID must not be empty");
    });

    test.each(["", " "])("rejects invalid car ID: %j", (carId) => {
      expect(
        () => new Reservation("res-001", carId, period),
      ).toThrow("Car ID must not be empty");
    });
  });

  describe("conflictsWith", () => {
    const reservation = new Reservation(
      "res-001",
      "car-001",
      period,
    );

    test.each([
      ["same car with overlapping period", "car-001", true, true],
      ["same car with separate period", "car-001", false, false],
      ["different car with overlapping period", "car-002", true, false],
      ["different car with separate period", "car-002", false, false],
    ] as const)("%s", (_name, carId, overlaps, expected) => {
      const requestedPeriod = overlaps
        ? new DateRange(
            new Date("2026-11-03T10:00:00Z"),
            new Date("2026-11-07T10:00:00Z"),
          )
        : new DateRange(
            new Date("2026-11-06T10:00:00Z"),
            new Date("2026-11-08T10:00:00Z"),
          );

      expect(
        reservation.conflictsWith(carId, requestedPeriod),
      ).toBe(expected);
    });
  });
});