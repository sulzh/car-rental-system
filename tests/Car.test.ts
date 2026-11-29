import { describe, expect, test } from "vitest";
import { Car } from "../src/domain/Car";
import { CarType } from "../src/domain/CarType";

describe("Car", () => {
  test("creates a car with the given ID and type", () => {
    const car = new Car("car-001", CarType.SUV);

    expect(car.id).toBe("car-001");
    expect(car.type).toBe(CarType.SUV);
  });

  test.each(["", " ", "   "])(
    "rejects an empty or whitespace-only ID: %j",
    (id) => {
      expect(() => new Car(id, CarType.SEDAN)).toThrow(
        "Car ID must not be empty",
      );
    },
  );
});
