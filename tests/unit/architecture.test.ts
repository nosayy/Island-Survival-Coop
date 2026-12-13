import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

async function ruleIds(source: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(source, { filePath });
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
    const rules = await ruleIds(
      'import "../server/world";',
      "src/client/architecture-fixture.ts",
    );

    expect(rules).toContain("no-restricted-imports");
  });

  it("rejects renderer and server imports from shared code", async () => {
    const rules = await ruleIds(
      'import Phaser from "phaser"; import "../../client/game"; import "../../server/world";',
      "src/shared/contracts/architecture-fixture.ts",
    );

    expect(rules.filter((rule) => rule === "no-restricted-imports")).toHaveLength(3);
  });

  it("rejects browser globals in shared and server modules", async () => {
    const sharedRules = await ruleIds(
      "const root = document.body; const width = window.innerWidth;",
      "src/shared/contracts/architecture-fixture.ts",
    );
    const serverRules = await ruleIds(
      "const token = localStorage.getItem('session'); const agent = navigator.userAgent;",
      "src/server/architecture-fixture.ts",
    );

    expect(sharedRules).toContain("no-restricted-globals");
    expect(serverRules).toContain("no-restricted-globals");
  });

  it("rejects client rendering dependencies in authoritative server code", async () => {
    const rules = await ruleIds(
      'import Phaser from "phaser"; import "../../client/game";',
      "src/server/architecture-fixture.ts",
    );

    expect(rules.filter((rule) => rule === "no-restricted-imports")).toHaveLength(2);
  });
});
