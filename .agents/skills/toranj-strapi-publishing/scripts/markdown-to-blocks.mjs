import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const [, , srcArg, outArg] = process.argv;
if (!srcArg || !outArg) {
  console.error("Usage: node markdown-to-blocks.mjs <input-articles.json> <output-blocks.json>");
  process.exit(1);
}

function parseInline(text) {
  const nodes = [];
  const regex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*)/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: "text", text: text.slice(lastIndex, match.index) });
    }
    if (match[2] !== undefined && match[3] !== undefined) {
      nodes.push({
        type: "link",
        url: match[3],
        children: [{ type: "text", text: match[2] }],
      });
    } else if (match[4] !== undefined) {
      nodes.push({ type: "text", text: match[4], bold: true });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    nodes.push({ type: "text", text: text.slice(lastIndex) });
  }
  return nodes.length > 0 ? nodes : [{ type: "text", text: "" }];
}

export function markdownToBlocks(md) {
  const lines = md.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        children: parseInline(headingMatch[2].trim()),
      });
      i++;
      continue;
    }

    if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|---")) {
      const headers = line.split("|").slice(1, -1).map((h) => h.trim());
      i += 2;
      const listItems = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cols = lines[i].trim().split("|").slice(1, -1).map((c) => c.trim());
        const itemChildren = [];
        cols.forEach((val, idx) => {
          if (idx > 0) itemChildren.push({ type: "text", text: " — " });
          const header = headers[idx] || `ستون ${idx + 1}`;
          itemChildren.push({ type: "text", text: `${header}: `, bold: true });
          itemChildren.push(...parseInline(val));
        });
        listItems.push({ type: "list-item", children: itemChildren });
        i++;
      }
      if (listItems.length > 0) {
        blocks.push({ type: "list", format: "unordered", children: listItems });
      }
      continue;
    }

    if (line.startsWith("- ")) {
      const listItems = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        listItems.push({
          type: "list-item",
          children: parseInline(lines[i].trim().slice(2).trim()),
        });
        i++;
      }
      blocks.push({ type: "list", format: "unordered", children: listItems });
      continue;
    }

    const paraLines = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().match(/^#{2,3}\s+/) &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("|")
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "paragraph", children: parseInline(paraLines.join(" ")) });
  }

  return blocks;
}

const data = JSON.parse(readFileSync(srcArg, "utf8"));
const converted = {
  categories: data.categories,
  articles: data.articles.map((a) => ({
    ...a,
    bodyBlocks: markdownToBlocks(a.body),
    body: undefined,
  })),
};

mkdirSync(path.dirname(path.resolve(outArg)), { recursive: true });
writeFileSync(outArg, JSON.stringify(converted, null, 2), "utf8");
console.log(`Converted ${converted.articles.length} articles to ${outArg}`);
