import { describe, expect, test } from "vitest";
import { buildPath, get } from "../src/02-mapped-template.js";

describe("helpers con tipos avanzados", () => {
  test("get por ruta", () => {
    const u = { perfil: { redes: { github: "iv4n89" } } };
    expect(get(u, "perfil.redes.github")).toBe("iv4n89");
  });

  test("buildPath", () => {
    expect(buildPath("/users/:id/posts/:postId", { id: "7", postId: "a b" })).toBe("/users/7/posts/a%20b");
  });
});
