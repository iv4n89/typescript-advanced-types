/**
 * Mapped types, key remapping (`as`) y template literal types.
 */

export type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

export type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

/** Hace opcionales solo las claves indicadas. */
export type PartialBy<T, K extends keyof T> = Simplify<Omit<T, K> & Partial<Pick<T, K>>>;

/** Aplana intersecciones para que el IDE muestre un objeto legible. */
export type Simplify<T> = { [K in keyof T]: T[K] } & {};

/** Claves cuyo valor es asignable a V. */
export type KeysOfType<T, V> = { [K in keyof T]-?: T[K] extends V ? K : never }[keyof T];

// --- Key remapping --------------------------------------------------------

export type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

export type Setters<T> = {
  [K in keyof T as `set${Capitalize<string & K>}`]: (valor: T[K]) => void;
};

/** Eventos `xxxChanged` a partir de las propiedades de un modelo. */
export type ChangeEvents<T> = {
  [K in keyof T as `${string & K}Changed`]: { anterior: T[K]; nuevo: T[K] };
};

// --- Template literal types ----------------------------------------------

export type CamelCase<S extends string> = S extends `${infer A}_${infer B}`
  ? `${Lowercase<A>}${Capitalize<CamelCase<B>>}`
  : Lowercase<S>;

export type CamelCaseKeys<T> = T extends readonly unknown[]
  ? { [I in keyof T]: CamelCaseKeys<T[I]> }
  : T extends object
    ? { [K in keyof T as K extends string ? CamelCase<K> : K]: CamelCaseKeys<T[K]> }
    : T;

export type Split<S extends string, D extends string> = S extends `${infer A}${D}${infer B}`
  ? [A, ...Split<B, D>]
  : S extends ""
    ? []
    : [S];

export type Join<T extends readonly string[], D extends string> = T extends readonly [
  infer H extends string,
  ...infer R extends string[],
]
  ? R extends []
    ? H
    : `${H}${D}${Join<R, D>}`
  : "";

/** Rutas con notación punto de un objeto anidado: "a" | "a.b" | "a.b.c" */
export type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? K | `${K}.${Paths<T[K]>}` : K;
    }[keyof T & string]
  : never;

export type PathValue<T, P extends string> = P extends `${infer K}.${infer R}`
  ? K extends keyof T
    ? PathValue<T[K], R>
    : never
  : P extends keyof T
    ? T[P]
    : never;

export function get<T, P extends Paths<T>>(obj: T, ruta: P): PathValue<T, P> {
  return ruta.split(".").reduce<unknown>((acc, k) => (acc as Record<string, unknown>)[k], obj) as PathValue<T, P>;
}

/** Extrae los parámetros de una ruta estilo Express: "/users/:id/posts/:postId" */
export type RouteParams<R extends string> = R extends `${string}:${infer P}/${infer Resto}`
  ? { [K in P | keyof RouteParams<`/${Resto}`>]: string }
  : R extends `${string}:${infer P}`
    ? { [K in P]: string }
    : {};

export function buildPath<R extends string>(ruta: R, params: RouteParams<R>): string {
  return ruta.replace(/:(\w+)/g, (_, k: string) => encodeURIComponent((params as Record<string, string>)[k] ?? ""));
}
