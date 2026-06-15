# TypeScript avanzado

```bash
npm install
npm test        # tests de runtime + tests de tipos (vitest --typecheck)
```

| Fichero | Temas |
|---|---|
| `01-condicionales.ts` | `infer`, distributividad y cómo desactivarla, `Equals` exacto, manipulación de tuplas, aritmética con longitudes de tupla, `UnionToIntersection`, `UnionToTuple` |
| `02-mapped-template.ts` | Modificadores `-readonly`/`-?`, key remapping con `as`, `DeepReadonly`, `CamelCaseKeys` recursivo, `Split`/`Join`, `Paths`/`PathValue` y un `get()` tipado, parámetros de rutas estilo Express |
| `03-branded-result.ts` | Branded types con `unique symbol`, `Result<T, E>`, `combine` que acumula errores con inferencia, `match` exhaustivo sobre uniones discriminadas |
| `04-apis-type-safe.ts` | Event emitter tipado, builder con *type-state* (`build()` solo compila con los campos requeridos), query builder que infiere `Pick<Row, Selected>` |

Los tests de tipos usan `expectTypeOf` y `@ts-expect-error` para comprobar también lo que **no** debe compilar.
