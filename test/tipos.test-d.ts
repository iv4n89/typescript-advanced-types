import { describe, expectTypeOf, test } from "vitest";
import type * as C from "../src/01-condicionales.js";
import type * as M from "../src/02-mapped-template.js";

describe("tipos condicionales", () => {
  test("utilidades reimplementadas", () => {
    expectTypeOf<C.MyAwaited<Promise<Promise<number>>>>().toEqualTypeOf<number>();
    expectTypeOf<C.MyReturnType<() => string>>().toEqualTypeOf<string>();
    expectTypeOf<C.MyParameters<(a: number, b: string) => void>>().toEqualTypeOf<[a: number, b: string]>();
  });

  test("distributividad", () => {
    expectTypeOf<C.ToArray<string | number>>().toEqualTypeOf<string[] | number[]>();
    expectTypeOf<C.ToArrayNonDist<string | number>>().toEqualTypeOf<(string | number)[]>();
    expectTypeOf<C.IsUnion<"a" | "b">>().toEqualTypeOf<true>();
    expectTypeOf<C.IsUnion<"a">>().toEqualTypeOf<false>();
    expectTypeOf<C.IsNever<never>>().toEqualTypeOf<true>();
  });

  test("tuplas y aritmética", () => {
    expectTypeOf<C.Reverse<[1, 2, 3]>>().toEqualTypeOf<[3, 2, 1]>();
    expectTypeOf<C.Flatten<[1, [2, [3, 4]], 5]>>().toEqualTypeOf<[1, 2, 3, 4, 5]>();
    expectTypeOf<C.Last<[1, 2, 3]>>().toEqualTypeOf<3>();
    expectTypeOf<C.Add<7, 5>>().toEqualTypeOf<12>();
    expectTypeOf<C.Subtract<10, 4>>().toEqualTypeOf<6>();
  });

  test("unión ↔ intersección ↔ tupla", () => {
    expectTypeOf<C.UnionToIntersection<{ a: 1 } | { b: 2 }>>().toEqualTypeOf<{ a: 1 } & { b: 2 }>();
    expectTypeOf<C.UnionToTuple<"a" | "b" | "c">["length"]>().toEqualTypeOf<3>();
  });
});

describe("mapped y template literal types", () => {
  type Usuario = { id: number; nombre: string; perfil: { email: string; redes: { github: string } } };

  test("getters y eventos", () => {
    expectTypeOf<M.Getters<{ edad: number }>>().toEqualTypeOf<{ getEdad: () => number }>();
    expectTypeOf<M.ChangeEvents<{ edad: number }>>().toEqualTypeOf<{
      edadChanged: { anterior: number; nuevo: number };
    }>();
  });

  test("camelCase recursivo", () => {
    expectTypeOf<M.CamelCase<"USER_ID_KEY">>().toEqualTypeOf<"userIdKey">();
    expectTypeOf<M.CamelCaseKeys<{ user_id: number; datos_extra: { fecha_alta: string }[] }>>().toEqualTypeOf<{
      userId: number;
      datosExtra: { fechaAlta: string }[];
    }>();
  });

  test("split / join", () => {
    expectTypeOf<M.Split<"a,b,c", ",">>().toEqualTypeOf<["a", "b", "c"]>();
    expectTypeOf<M.Join<["a", "b", "c"], "-">>().toEqualTypeOf<"a-b-c">();
  });

  test("paths y get tipado", () => {
    expectTypeOf<M.Paths<Usuario>>().toEqualTypeOf<
      "id" | "nombre" | "perfil" | "perfil.email" | "perfil.redes" | "perfil.redes.github"
    >();
    expectTypeOf<M.PathValue<Usuario, "perfil.redes.github">>().toEqualTypeOf<string>();
  });

  test("parámetros de ruta", () => {
    expectTypeOf<M.RouteParams<"/users/:id/posts/:postId">>().toEqualTypeOf<{ id: string; postId: string }>();
    expectTypeOf<M.KeysOfType<Usuario, string>>().toEqualTypeOf<"nombre">();
    expectTypeOf<M.PartialBy<{ a: 1; b: 2 }, "b">>().toEqualTypeOf<{ a: 1; b?: 2 }>();
  });
});
