import { expect, test } from "vitest";
import { renderGreeting } from "../src/greeting";

test("replaces every {{title}}", () => {
  expect(renderGreeting("{{title}}: hello, {{title}}", "Note")).toBe("Note: hello, Note");
});

test("inserts titles that look like replacement patterns as they are", () => {
  expect(renderGreeting("{{title}}", "$& and $1")).toBe("$& and $1");
});
