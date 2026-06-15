/**
 * Branded types, validación en el borde y Result tipado.
 */

declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };

export type UserId = Brand<string, "UserId">;
export type Email = Brand<string, "Email">;
export type Euros = Brand<number, "Euros">;

export type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

export const Ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const Err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export type ValidationError = { campo: string; mensaje: string };

export function parseEmail(input: string): Result<Email, ValidationError> {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input)
    ? Ok(input.toLowerCase() as Email)
    : Err({ campo: "email", mensaje: `Email inválido: ${input}` });
}

export function parseEuros(input: number): Result<Euros, ValidationError> {
  return Number.isFinite(input) && input >= 0
    ? Ok((Math.round(input * 100) / 100) as Euros)
    : Err({ campo: "importe", mensaje: "El importe debe ser un número positivo" });
}

export const sumarEuros = (a: Euros, b: Euros): Euros => (Math.round((a + b) * 100) / 100) as Euros;

/** Combina un objeto de Results en un Result de objeto, acumulando todos los errores. */
export function combine<R extends Record<string, Result<unknown, unknown>>>(
  results: R,
): Result<
  { [K in keyof R]: R[K] extends Result<infer T, unknown> ? T : never },
  Array<R[keyof R] extends Result<unknown, infer E> ? E : never>
> {
  const values: Record<string, unknown> = {};
  const errors: unknown[] = [];
  for (const [k, r] of Object.entries(results)) {
    if (r.ok) values[k] = r.value;
    else errors.push(r.error);
  }
  return (errors.length ? Err(errors) : Ok(values)) as never;
}

// --- Matching exhaustivo sobre uniones discriminadas ----------------------

export type Forma =
  | { tipo: "circulo"; radio: number }
  | { tipo: "rect"; ancho: number; alto: number }
  | { tipo: "triangulo"; base: number; altura: number };

type Matcher<U extends { tipo: string }, R> = { [K in U["tipo"]]: (v: Extract<U, { tipo: K }>) => R };

export function match<U extends { tipo: string }, R>(valor: U, casos: Matcher<U, R>): R {
  const caso = casos[valor.tipo as U["tipo"]] as (v: U) => R;
  return caso(valor);
}

export const area = (f: Forma): number =>
  match(f, {
    circulo: ({ radio }) => Math.PI * radio ** 2,
    rect: ({ ancho, alto }) => ancho * alto,
    triangulo: ({ base, altura }) => (base * altura) / 2,
  });

export function assertNever(x: never): never {
  throw new Error(`Caso no contemplado: ${JSON.stringify(x)}`);
}
