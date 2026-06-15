/**
 * APIs type-safe: event emitter tipado, builder con estado en el tipo
 * y un mini query builder con inferencia del resultado.
 */

// --- Event emitter tipado -------------------------------------------------

export class TypedEmitter<Events extends Record<string, unknown[]>> {
  private listeners: { [E in keyof Events]?: Set<(...args: Events[E]) => void> } = {};

  on<E extends keyof Events>(evento: E, fn: (...args: Events[E]) => void): () => void {
    (this.listeners[evento] ??= new Set()).add(fn);
    return () => this.listeners[evento]?.delete(fn);
  }

  once<E extends keyof Events>(evento: E, fn: (...args: Events[E]) => void): () => void {
    const off = this.on(evento, (...args) => {
      off();
      fn(...args);
    });
    return off;
  }

  emit<E extends keyof Events>(evento: E, ...args: Events[E]): void {
    this.listeners[evento]?.forEach((fn) => fn(...args));
  }
}

// --- Builder que obliga a rellenar campos requeridos ----------------------

type Requeridos = "url" | "method";

type HttpConfig = { url: string; method: "GET" | "POST" | "PUT" | "DELETE"; headers: Record<string, string>; body?: unknown };

export class RequestBuilder<Set extends keyof HttpConfig = never> {
  private constructor(private readonly cfg: Partial<HttpConfig>) {}

  static create(): RequestBuilder<"headers"> {
    return new RequestBuilder({ headers: {} });
  }

  url(url: string): RequestBuilder<Set | "url"> {
    return new RequestBuilder({ ...this.cfg, url });
  }

  method(method: HttpConfig["method"]): RequestBuilder<Set | "method"> {
    return new RequestBuilder({ ...this.cfg, method });
  }

  header(k: string, v: string): RequestBuilder<Set> {
    return new RequestBuilder({ ...this.cfg, headers: { ...this.cfg.headers, [k]: v } });
  }

  body(body: unknown): RequestBuilder<Set | "body"> {
    return new RequestBuilder({ ...this.cfg, body });
  }

  /**
   * Solo se puede llamar sin argumentos cuando url y method se han establecido;
   * si falta alguno, el compilador pide un argumento cuyo tipo describe qué falta.
   */
  build(
    ..._faltan: [Exclude<Requeridos, Set>] extends [never] ? [] : [error: `Falta configurar: ${Exclude<Requeridos, Set>}`]
  ): HttpConfig {
    return this.cfg as HttpConfig;
  }
}

// --- Query builder con inferencia del tipo de fila -----------------------

export class Query<Row, Selected extends keyof Row = keyof Row> {
  private constructor(
    private readonly rows: readonly Row[],
    private readonly campos: readonly Selected[] | null,
    private readonly filtros: ReadonlyArray<(r: Row) => boolean>,
    private readonly orden: { campo: keyof Row; dir: "asc" | "desc" } | null,
    private readonly limite: number | null,
  ) {}

  static from<Row>(rows: readonly Row[]): Query<Row> {
    return new Query(rows, null, [], null, null);
  }

  select<K extends keyof Row>(...campos: K[]): Query<Row, K> {
    return new Query<Row, K>(this.rows, campos, this.filtros, this.orden, this.limite);
  }

  where<K extends keyof Row>(campo: K, op: "=" | "!=" | ">" | "<", valor: Row[K]): Query<Row, Selected> {
    const pred = (r: Row): boolean => {
      const v = r[campo];
      switch (op) {
        case "=": return v === valor;
        case "!=": return v !== valor;
        case ">": return v > valor;
        case "<": return v < valor;
      }
    };
    return new Query(this.rows, this.campos, [...this.filtros, pred], this.orden, this.limite);
  }

  orderBy(campo: keyof Row, dir: "asc" | "desc" = "asc"): Query<Row, Selected> {
    return new Query(this.rows, this.campos, this.filtros, { campo, dir }, this.limite);
  }

  limit(n: number): Query<Row, Selected> {
    return new Query(this.rows, this.campos, this.filtros, this.orden, n);
  }

  run(): Array<Pick<Row, Selected>> {
    let res = this.rows.filter((r) => this.filtros.every((f) => f(r)));
    if (this.orden) {
      const { campo, dir } = this.orden;
      const s = dir === "asc" ? 1 : -1;
      res = [...res].sort((a, b) => (a[campo] < b[campo] ? -s : a[campo] > b[campo] ? s : 0));
    }
    if (this.limite !== null) res = res.slice(0, this.limite);
    const campos = this.campos;
    if (!campos) return res;
    return res.map((r) => Object.fromEntries(campos.map((c) => [c, r[c]])) as Pick<Row, Selected>);
  }
}
