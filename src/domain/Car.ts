import type { CarType } from "./CarType";

export class Car {
  constructor(
    public readonly id: string,
    public readonly type: CarType,
  ) {
    if (!id.trim()) {
      throw new Error("Car ID must not be empty");
    }
  }
}
