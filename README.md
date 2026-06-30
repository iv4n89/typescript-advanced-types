# TypeScript Advanced Types

Type-level programming in TypeScript: conditional types, `infer`, mapped and template literal types, branded types, and type-safe API design. Runtime behaviour is covered by Vitest tests. The type-level work is covered by **type tests** (`expectTypeOf` + `@ts-expect-error`), which also check what must *not* compile.

```bash
npm ci
npm test          # runtime tests + type tests (vitest --typecheck)
npm run typecheck
```

## Contents

| File | Topics |
|---|---|
| `src/01-condicionales.ts` | Re-implemented `Awaited`/`ReturnType`/`Parameters`, distributive conditional types and how to disable distribution, exact type equality (`Equals`), tuple manipulation (`Reverse`, `Flatten`, `Last`), type-level arithmetic using tuple lengths, `UnionToIntersection`, `UnionToTuple` |
| `src/02-mapped-template.ts` | `-readonly` / `-?` modifiers, key remapping with `as`, `DeepReadonly`, recursive `CamelCaseKeys`, `Split` / `Join`, dot-notation `Paths<T>` / `PathValue` with a typed `get()`, Express-style route params with a typed `buildPath()` |
| `src/03-branded-result.ts` | Branded types with `unique symbol`, validation at the boundary, a `Result<T, E>` type, `combine()` that infers the combined value and accumulates errors, exhaustive `match()` over discriminated unions |
| `src/04-apis-type-safe.ts` | Typed event emitter, a *type-state* builder (`build()` only compiles once required fields are set, and the error message says which ones are missing), a query builder that infers `Pick<Row, Selected>` |

## Requirements

- Node.js 22+

## About this repository

This is a **reconstruction** of coursework I did in June–July 2026. The original code only lived on my machine and was lost when I reinstalled the operating system. Commit dates reflect when it was rebuilt, not when the courses were taken.

Source comments and identifiers are in Spanish.
