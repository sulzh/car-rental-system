import { describe, expect, test } from "vitest";
import { DateRange } from "../src/domain/DateRange";

describe("DateRange", () => {
  test("preserves the start and end dates", () => {
    const start = new Date("2026-11-01T10:00:00Z");
    const end = new Date("2026-11-05T10:00:00Z");

    const range = new DateRange(start, end);

    expect(range.start).toEqual(start);
    expect(range.end).toEqual(end);
  });

  test("protects internal state from external date mutations", () => {
    const range = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );

    const start = range.start;
    const end = range.end;
    start.setUTCDate(10);
    end.setUTCDate(20);

    expect(range.start.toISOString()).toBe("2026-11-01T10:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-11-05T10:00:00.000Z");
  });

  test("throws when the start date is invalid", () => {
    expect(
      () =>
        new DateRange(new Date("invalid"), new Date("2026-11-05T10:00:00Z")),
    ).toThrow("Invalid date");
  });

  test("throws when the end date is invalid", () => {
    expect(
      () =>
        new DateRange(new Date("2026-11-01T10:00:00Z"), new Date("invalid")),
    ).toThrow("Invalid date");
  });

  test("throws when start is equal to end", () => {
    const date = new Date("2026-11-01T10:00:00Z");

    expect(() => new DateRange(date, new Date(date))).toThrow(
      "Start date must be before end date",
    );
  });

  test("throws when start is after end", () => {
    expect(
      () =>
        new DateRange(
          new Date("2026-11-05T10:00:00Z"),
          new Date("2026-11-01T10:00:00Z"),
        ),
    ).toThrow("Start date must be before end date");
  });

  test("detects partial overlap on the right", () => {
    const range = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );
    const overlapping = new DateRange(
      new Date("2026-11-04T10:00:00Z"),
      new Date("2026-11-07T10:00:00Z"),
    );

    expect(range.overlaps(overlapping)).toBe(true);
  });

  test("detects partial overlap on the left", () => {
    const range = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );
    const overlapping = new DateRange(
      new Date("2026-10-30T10:00:00Z"),
      new Date("2026-11-03T10:00:00Z"),
    );

    expect(range.overlaps(overlapping)).toBe(true);
  });

  test("does not consider adjacent ranges overlapping", () => {
    const first = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-03T10:00:00Z"),
    );
    const second = new DateRange(
      new Date("2026-11-03T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );

    expect(first.overlaps(second)).toBe(false);
    expect(second.overlaps(first)).toBe(false);
  });

  test("does not report separate ranges as overlapping", () => {
    const first = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-02T10:00:00Z"),
    );
    const second = new DateRange(
      new Date("2026-11-05T10:00:00Z"),
      new Date("2026-11-06T10:00:00Z"),
    );

    expect(first.overlaps(second)).toBe(false);
  });

  test("detects identical ranges as overlapping", () => {
    const first = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );

    const second = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );

    expect(first.overlaps(second)).toBe(true);
  });

  test("detects fully contained ranges as overlapping", () => {
    const outer = new DateRange(
      new Date("2026-11-01T10:00:00Z"),
      new Date("2026-11-05T10:00:00Z"),
    );

    const inner = new DateRange(
      new Date("2026-11-02T10:00:00Z"),
      new Date("2026-11-03T10:00:00Z"),
    );

    expect(outer.overlaps(inner)).toBe(true);
    expect(inner.overlaps(outer)).toBe(true);
  });

  test("is unaffected by mutations of constructor arguments", () => {
    const start = new Date("2026-11-01T10:00:00Z");
    const end = new Date("2026-11-05T10:00:00Z");

    const range = new DateRange(start, end);

    start.setUTCDate(10);
    end.setUTCDate(20);

    expect(range.start.toISOString()).toBe("2026-11-01T10:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-11-05T10:00:00.000Z");
  });
});
