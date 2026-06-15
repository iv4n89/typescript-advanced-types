import { describe, expect, expectTypeOf, test, vi } from "vitest";
import { area, combine, parseEmail, parseEuros, sumarEuros, type Email, type Euros } from "../src/03-branded-result.js";
import { Query, RequestBuilder, TypedEmitter } from "../src/04-apis-type-safe.js";

describe("branded types y Result", () => {
  test("parseo válido e inválido", () => {
    const e = parseEmail("Ivan@Example.com");
    expect(e).toEqual({ ok: true, value: "ivan@example.com" });
    if (e.ok) expectTypeOf(e.value).toEqualTypeOf<Email>();
    expect(parseEmail("no-es-email").ok).toBe(false);
  });

  test("un string normal no es un Email", () => {
    // @ts-expect-error string no asignable a Email
    const _e: Email = "a@b.com";
    // @ts-expect-error number no asignable a Euros
    sumarEuros(1, 2);
  });

  test("combine acumula errores", () => {
    const r = combine({ email: parseEmail("x"), importe: parseEuros(-3) });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toHaveLength(2);

    const ok = combine({ email: parseEmail("a@b.es"), importe: parseEuros(10.555) });
    expect(ok).toEqual({ ok: true, value: { email: "a@b.es", importe: 10.56 } });
    if (ok.ok) expectTypeOf(ok.value).toEqualTypeOf<{ email: Email; importe: Euros }>();
  });

  test("match exhaustivo", () => {
    expect(area({ tipo: "rect", ancho: 2, alto: 3 })).toBe(6);
    expect(area({ tipo: "triangulo", base: 4, altura: 5 })).toBe(10);
  });
});

describe("APIs type-safe", () => {
  test("emitter tipado", () => {
    const em = new TypedEmitter<{ login: [usuario: string, ts: number]; logout: [] }>();
    const fn = vi.fn();
    em.once("login", fn);
    em.emit("login", "ana", 1);
    em.emit("login", "ana", 2);
    expect(fn).toHaveBeenCalledTimes(1);
    // @ts-expect-error falta el timestamp
    em.emit("login", "ana");
  });

  test("builder exige url y method", () => {
    const req = RequestBuilder.create().url("/api").header("x", "1").method("GET").build();
    expect(req).toEqual({ url: "/api", method: "GET", headers: { x: "1" } });
    // @ts-expect-error build no disponible sin method
    RequestBuilder.create().url("/api").build();
  });

  test("query builder infiere el tipo de fila", () => {
    const users = [
      { id: 1, nombre: "ana", edad: 31 },
      { id: 2, nombre: "luis", edad: 25 },
      { id: 3, nombre: "eva", edad: 40 },
    ];
    const res = Query.from(users).select("nombre", "edad").where("edad", ">", 26).orderBy("edad", "desc").limit(1).run();
    expect(res).toEqual([{ nombre: "eva", edad: 40 }]);
    expectTypeOf(res).toEqualTypeOf<Array<{ nombre: string; edad: number }>>();
    // @ts-expect-error el valor debe ser number
    Query.from(users).where("edad", "=", "40");
  });
});
