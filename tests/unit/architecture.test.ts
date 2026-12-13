import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

async function ruleIds(source: string, filePath: string): Promise<string[]> {
  const eslint = new ESLint();
  const [result] = await eslint.lintText(source, { filePath });
  if (!result) {
    throw new Error("ESLint returned no result for the virtual fixture.");
  }
  return result.messages.map((message) => message.ruleId ?? "");
}

describe("module dependency boundaries", () => {
  it("allows client code to depend on shared utilities", async () => {
    const rules = await ruleIds(
      'import { distance2D } from "../shared/math";',
      "src/client/architecture-fixture.ts",
    );
    expect(rules).not.toContain("no-restricted-imports");
  });

  it("rejects client imports of server internals", async () => {
    const rules = await ruleIds('import "../server/world";', "src/client/architecture-fixture.ts");
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects Phaser imports from shared code", async () => {
    const rules = await ruleIds(
      'import Phaser from "phaser";',
      "src/shared/contracts/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects client imports from shared code", async () => {
    const rules = await ruleIds(
      'import "../../client/game";',
      "src/shared/contracts/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects server imports from shared code", async () => {
    const rules = await ruleIds(
      'import "../../server/world";',
      "src/shared/contracts/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects browser globals from shared code", async () => {
    const rules = await ruleIds(
      "const root = document.body;",
      "src/shared/contracts/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-globals");
  });

  it("rejects Phaser imports from server code", async () => {
    const rules = await ruleIds(
      'import Phaser from "phaser";',
      "src/server/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects client imports from server code", async () => {
    const rules = await ruleIds(
      'import "../../client/game";',
      "src/server/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects browser storage from server code", async () => {
    const rules = await ruleIds(
      "const token = localStorage.getItem('session');",
      "src/server/architecture-fixture.ts",
    );
    expect(rules).toContain("no-restricted-globals");
  });
});
