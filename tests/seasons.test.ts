import { describe, expect, it } from "vitest";
import { getCurrentSeason, seasonOrder, seasonRank } from "@/lib/seasons";

// Noon in Bangladesh (UTC+6) on the given day.
const bd = (iso: string) => new Date(`${iso}T06:00:00Z`);

describe("Bengali six-season calendar", () => {
  it.each([
    ["2026-01-05", "sheet"],
    ["2026-02-13", "sheet"],
    ["2026-02-14", "boshonto"],
    ["2026-04-13", "boshonto"],
    ["2026-04-14", "grishma"],
    ["2026-06-14", "grishma"],
    ["2026-06-15", "borsha"],
    ["2026-08-16", "shorot"],
    ["2026-10-17", "hemonto"],
    ["2026-11-27", "hemonto"],
    ["2026-12-15", "hemonto"],
    ["2026-12-16", "sheet"],
  ])("%s is %s", (date, season) => {
    expect(getCurrentSeason(bd(date))).toBe(season);
  });

  it("uses Bangladesh time, not UTC (23:30 UTC on 15 Dec is already 16 Dec in Dhaka)", () => {
    expect(getCurrentSeason(new Date("2026-12-15T23:30:00Z"))).toBe("sheet");
  });

  it("admin override wins; invalid override is ignored", () => {
    expect(getCurrentSeason(bd("2026-11-27"), "sheet")).toBe("sheet");
    expect(getCurrentSeason(bd("2026-11-27"), "nonsense")).toBe("hemonto");
  });

  it("orders all six seasons starting from the current one", () => {
    expect(seasonOrder("hemonto")).toEqual(["hemonto", "sheet", "boshonto", "grishma", "borsha", "shorot"]);
  });

  it("ranks products: current season first, year-round last, earliest matching season wins", () => {
    const order = seasonOrder("hemonto");
    expect(seasonRank(["hemonto", "sheet"], order)).toBe(0);
    expect(seasonRank(["sheet"], order)).toBe(1);
    expect(seasonRank(["borsha", "boshonto"], order)).toBe(2);
    expect(seasonRank([], order)).toBe(6);
  });
});
