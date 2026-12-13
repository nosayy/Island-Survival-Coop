import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

async function ruleIds(source: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(source, { filePath });
  return result.messages.map((message) => message.ruleId ?? "");
}

describe("module dependency boundaries", () => {
  it("allows client code to depend on shared utilities", async () => {
    const source = ["import { distance2D } from '../shared/math';"].join("\n");
    const rules = await ruleIds(source, "src/client/architecture-fixture.ts");

    expect(rules).not.toContain("no-restricted-imports");
  });

  it("rejects client imports of server internals", async () => {
    const source = ["import '../server/world';"].join("\n");
    const rules = await ruleIds(source, "src/client/architecture-fixture.ts");

    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects renderer and server imports from shared code", async () => {
    const source = [
      "import Phaser from 'phaser';",
      "import '../../client/game';",
      "import '../../server/world';",
    ].join("\n");
    const rules = await ruleIds(source, "src/shared/contracts/architecture-fixture.ts");
    const restrictedImportCount = rules.filter(
      (rule) => rule === "no-restricted-imports",
    ).length;

    expect(restrictedImportCount).toBe(3);
  });

  it("rejects browser globals in shared and server modules", async () => {
    const sharedSource = [
      "const root = document.body;",
      "const width = window.innerWidth;",
    ].join("\n");
    const serverSource = [
      "const token = localStorage.getItem('session');",
      "const agent = navigator.userAgent;",
    ].join("\n");
    const sharedRules = await ruleIds(
      sharedSource,
      "src/shared/contracts/architecture-fixture.ts",
    );
    const serverRules = await ruleIds(serverSource, "src/server/architecture-fixture.ts");

    expect(sharedRules).toContain("no-restricted-globals");
    expect(serverRules).toContain("no-restricted-globals");
  });

  it("rejects client rendering dependencies in authoritative server code", async () => {
    const source = [
      "import Phaser from 'phaser';",
      "import '../../client/game';",
    ].join("\n");
    const rules = await ruleIds(source, "src/server/architecture-fixture.ts");
    const restrictedImportCount = rules.filter(
      (rule) => rule === "no-restricted-imports",
    ).length;

    expect(restrictedImportCount).toBe(2);
  });
});
