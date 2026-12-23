import { describe, expect, it } from "vitest";
import { BackupFormatError, createCodec, dedupeIds, FutureVersionError, idOr, int, list, oneOf, str } from "../codec";

type V3 = { name: string; tags: string[] };

const codec = createCodec<V3>({
  app: "kit-test",
  version: 3,
  migrations: {
    2: (d) => ({ ...(d as object), tags: [] }),
    3: (d) => {
      const { title, ...rest } = d as { title?: string };
      return { ...rest, name: title ?? "" };
    },
  },
  sanitize: (d) => {
    const o = (d ?? {}) as Partial<V3>;
    return { name: str(o.name, ""), tags: list(o.tags, [], (t) => (typeof t === "string" ? t : null)) };
  },
});

describe("codec", () => {
  it("runs every migration from the stored version up to now, in order", () => {
    expect(codec.decode({ app: "kit-test", v: 1, data: { title: "Old" } })).toEqual({ name: "Old", tags: [] });
    expect(codec.decode({ app: "kit-test", v: 2, data: { title: "Mid", tags: ["a", 4] } })).toEqual({ name: "Mid", tags: ["a"] });
    expect(codec.decode({ app: "kit-test", v: 3, data: { name: "New", tags: [] } })).toEqual({ name: "New", tags: [] });
  });

  it("refuses to be built with a gap in its migrations", () => {
    expect(() => createCodec({ app: "x", version: 3, migrations: { 2: (d) => d }, sanitize: (d) => d })).toThrow(/missing migration to v3/);
  });

  it("rejects other apps, malformed envelopes and newer versions with typed errors", () => {
    expect(() => codec.decode({ app: "other", v: 1, data: {} })).toThrow(BackupFormatError);
    expect(() => codec.decode({ app: "kit-test", v: 0, data: {} })).toThrow(BackupFormatError);
    expect(() => codec.decode({ app: "kit-test", v: 1 })).toThrow(BackupFormatError);
    expect(() => codec.decode({ app: "kit-test", v: 4, data: {} })).toThrow(FutureVersionError);
    expect(() => codec.parseBackup("not json")).toThrow(BackupFormatError);
  });

  it("round-trips through a backup file", () => {
    const text = codec.serializeBackup({ name: "Me", tags: ["x"] }, new Date("2026-12-23T10:00:00Z"));
    expect(JSON.parse(text)).toMatchObject({ app: "kit-test", v: 3, savedAt: "2026-12-23T10:00:00.000Z" });
    expect(codec.parseBackup(`\n  ${text}\n`)).toEqual({ name: "Me", tags: ["x"] });
  });
});

describe("validation toolkit", () => {
  it("clamps, falls back and never throws", () => {
    expect(str(5, "d")).toBe("d");
    expect(str("abcdef", "", 3)).toBe("abc");
    expect(int(7.6, 0, 0, 10)).toBe(8);
    expect(int(99, 0, 0, 10)).toBe(10);
    expect(int(Number.NaN, 3, 0, 10)).toBe(3);
    expect(oneOf("b", ["a", "b"] as const, "a")).toBe("b");
    expect(oneOf("z", ["a", "b"] as const, "a")).toBe("a");
    expect(idOr("", 2, "x")).toBe("x3");
    expect(idOr("x".repeat(65), 0, "x")).toBe("x1");
  });

  it("maps lists, dropping rejects and capping length", () => {
    expect(list("nope", ["fallback"], () => null)).toEqual(["fallback"]);
    expect(list([1, "a", 2], [], (x) => (typeof x === "number" ? x * 2 : null))).toEqual([2, 4]);
    expect(list([1, 2, 3, 4], [], (x) => x as number, 2)).toEqual([1, 2]);
  });

  it("makes ids unique without touching unique ones", () => {
    const items = [{ id: "a" }, { id: "a" }, { id: "b" }, { id: "a" }];
    const out = dedupeIds(items);
    expect(out.map((x) => x.id)).toEqual(["a", "a-2", "b", "a-3"]);
    expect(out[0]).toBe(items[0]);
  });
});
