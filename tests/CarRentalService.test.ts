import { describe, expect, it } from "vitest";
import { CarRentalService } from "../src/services/CarRentalService";
import { CarType } from "../src/domain/CarType";
import { Car } from "../src/domain/Car";

describe("CarRentalService", () => {
  it("rejects duplicate car IDs", () => {
    expect(
      () =>
        new CarRentalService([
          new Car("car-1", CarType.SUV),
          new Car("car-1", CarType.SEDAN),
        ]),
    ).toThrow("Car IDs must be unique");
  });

  it.each([
    CarType.SEDAN,
    CarType.SUV,
    CarType.VAN,
  ])("creates a reservation for an available %s", (carType) => {
    const service = new CarRentalService([
      new Car("car-1", carType),
    ]);

    const result = service.reserve({
      carType,
      startDate: new Date("2026-12-01T10:00:00Z"),
      days: 3,
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.reservation.id).toBeTruthy();
      expect(result.reservation.carId).toBe("car-1");

      expect(result.reservation.period.start).toEqual(
        new Date("2026-12-01T10:00:00Z"),
      );

      expect(result.reservation.period.end).toEqual(
        new Date("2026-12-04T10:00:00Z"),
      );
    }
  });

  it("returns NO_CAR_AVAILABLE when no matching car is available", () => {
    const service = new CarRentalService([new Car("car-1", CarType.SEDAN)]);

    const result = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00.000Z"),
      days: 2,
    });

    expect(result).toEqual({
      success: false,
      reason: "NO_CAR_AVAILABLE",
    });
  });

  it("prevents overlapping reservations for the same car", () => {
    const service = new CarRentalService([new Car("car-1", CarType.SUV)]);

    const first = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00.000Z"),
      days: 5,
    });
    const overlapping = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-03T10:00:00.000Z"),
      days: 2,
    });

    expect(first.success).toBe(true);
    expect(overlapping).toEqual({
      success: false,
      reason: "NO_CAR_AVAILABLE",
    });
  });

  it("allows a reservation outside the booked period", () => {
    const service = new CarRentalService([new Car("car-1", CarType.SUV)]);

    service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00.000Z"),
      days: 3,
    });

    const result = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-04T10:00:00.000Z"),
      days: 2,
    });

    expect(result.success).toBe(true);
  });

  it("allows reservations up to the available fleet capacity", () => {
    const service = new CarRentalService([
      new Car("car-1", CarType.SUV),
      new Car("car-2", CarType.SUV),
      new Car("car-3", CarType.SEDAN),
    ]);

    const request = {
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00Z"),
      days: 3,
    };

    const first = service.reserve(request);
    const second = service.reserve(request);
    const third = service.reserve(request);

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);

    if (first.success && second.success) {
      expect(first.reservation.carId).not.toBe(
        second.reservation.carId,
      );
    }

    expect(third).toEqual({
      success: false,
      reason: "NO_CAR_AVAILABLE",
    });
  });

  it.each([0, -1, 1.5, Number.NaN])(
    "rejects invalid rental duration %p",
    (days) => {
      const service = new CarRentalService([new Car("car-1", CarType.SUV)]);

      expect(() =>
        service.reserve({
          carType: CarType.SUV,
          startDate: new Date("2026-12-01T10:00:00.000Z"),
          days,
        }),
      ).toThrow("Days must be a positive integer");
    },
  );

  it("checks availability against all existing reservations", () => {
    const service = new CarRentalService([
      new Car("car-1", CarType.SUV),
    ]);

    const first = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00Z"),
      days: 3,
    });

    const second = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-10T10:00:00Z"),
      days: 4,
    });

    const conflicting = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-09T10:00:00Z"),
      days: 3,
    });

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);

    expect(conflicting).toEqual({
      success: false,
      reason: "NO_CAR_AVAILABLE",
    });
  });

  it("returns NO_CAR_AVAILABLE for an empty inventory", () => {
    const service = new CarRentalService([]);

    const result = service.reserve({
      carType: CarType.SUV,
      startDate: new Date("2026-12-01T10:00:00Z"),
      days: 2,
    });

    expect(result).toEqual({
      success: false,
      reason: "NO_CAR_AVAILABLE",
    });
  });

  it("rejects an invalid start date", () => {
    const service = new CarRentalService([
      new Car("car-1", CarType.SUV),
    ]);

    expect(() =>
      service.reserve({
        carType: CarType.SUV,
        startDate: new Date("invalid"),
        days: 2,
      }),
    ).toThrow("Invalid date");
  });
});
