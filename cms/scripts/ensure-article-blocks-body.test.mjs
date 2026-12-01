import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBodyValueToBlocksJson, plainTextToBlocks } from "./ensure-article-blocks-body.mjs";

test("plainTextToBlocks splits paragraphs into Strapi Blocks nodes", () => {
  const blocks = plainTextToBlocks("پاراگراف اول\n\nپاراگراف دوم");
  assert.deepEqual(blocks, [
    { type: "paragraph", children: [{ type: "text", text: "پاراگراف اول" }] },
    { type: "paragraph", children: [{ type: "text", text: "پاراگراف دوم" }] },
  ]);
});

test("normalizeBodyValueToBlocksJson preserves valid JSON array and converts plain or invalid text", () => {
  const existingJson = JSON.stringify([{ type: "paragraph", children: [{ type: "text", text: "ok" }] }]);
  assert.equal(normalizeBodyValueToBlocksJson(existingJson), existingJson);

  const converted = normalizeBodyValueToBlocksJson("متن ساده مقاله");
  assert.equal(
    converted,
    JSON.stringify([{ type: "paragraph", children: [{ type: "text", text: "متن ساده مقاله" }] }]),
  );

  const bracketedPlainText = normalizeBodyValueToBlocksJson("[نکته] متن شروع با کروشه");
  assert.equal(
    bracketedPlainText,
    JSON.stringify([{ type: "paragraph", children: [{ type: "text", text: "[نکته] متن شروع با کروشه" }] }]),
  );

  assert.equal(normalizeBodyValueToBlocksJson("   "), "[]");
  assert.equal(normalizeBodyValueToBlocksJson(null), null);
});
