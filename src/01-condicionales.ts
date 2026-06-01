/**
 * Tipos condicionales, `infer` y distributividad.
 */

// --- Utilidades básicas reimplementadas ---------------------------------

export type MyAwaited<T> = T extends PromiseLike<infer U> ? MyAwaited<U> : T;

export type MyReturnType<F> = F extends (...args: never[]) => infer R ? R : never;

export type MyParameters<F> = F extends (...args: infer P) => unknown ? P : never;

// --- Distributividad -----------------------------------------------------

/** Distribuye sobre uniones: ToArray<string | number> = string[] | number[] */
export type ToArray<T> = T extends unknown ? T[] : never;

/** Envolver en tupla desactiva la distribución: (string | number)[] */
export type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;

export type IsNever<T> = [T] extends [never] ? true : false;

export type IsUnion<T, U = T> = IsNever<T> extends true
  ? false
  : T extends unknown
    ? [U] extends [T]
      ? false
      : true
    : never;

// --- Igualdad exacta de tipos (truco de la comparación de funciones genéricas) ---

export type Equals<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

// --- Tuplas --------------------------------------------------------------

export type Head<T extends readonly unknown[]> = T extends readonly [infer H, ...unknown[]] ? H : never;

export type Tail<T extends readonly unknown[]> = T extends readonly [unknown, ...infer R] ? R : [];

export type Last<T extends readonly unknown[]> = T extends readonly [...unknown[], infer L] ? L : never;

export type Reverse<T extends readonly unknown[]> = T extends readonly [infer H, ...infer R]
  ? [...Reverse<R>, H]
  : [];

export type Flatten<T extends readonly unknown[]> = T extends readonly [infer H, ...infer R]
  ? H extends readonly unknown[]
    ? [...Flatten<H>, ...Flatten<R>]
    : [H, ...Flatten<R>]
  : [];

/** Aritmética a nivel de tipos usando la longitud de tuplas. */
export type BuildTuple<N extends number, Acc extends unknown[] = []> = Acc["length"] extends N
  ? Acc
  : BuildTuple<N, [...Acc, unknown]>;

export type Add<A extends number, B extends number> = [...BuildTuple<A>, ...BuildTuple<B>]["length"];

export type Subtract<A extends number, B extends number> =
  BuildTuple<A> extends [...BuildTuple<B>, ...infer R] ? R["length"] : never;

// --- Uniones → intersecciones -------------------------------------------

/** Aprovecha la contravarianza de los parámetros de función. */
export type UnionToIntersection<U> = (U extends unknown ? (x: U) => void : never) extends (
  x: infer I,
) => void
  ? I
  : never;

export type LastOfUnion<U> =
  UnionToIntersection<U extends unknown ? () => U : never> extends () => infer L ? L : never;

export type UnionToTuple<U, L = LastOfUnion<U>> = IsNever<U> extends true
  ? []
  : [...UnionToTuple<Exclude<U, L>>, L];
