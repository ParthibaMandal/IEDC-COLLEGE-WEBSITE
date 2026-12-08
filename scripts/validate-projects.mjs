import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const projectsFile = path.join(root, "src/data/projects.ts");
const publicDir = path.join(root, "public");

const source = fs.readFileSync(projectsFile, "utf8");

const slugMatches = [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const imageMatches = [
  ...source.matchAll(/(?:coverImage|src):\s*"(\/images\/projects\/[^"]+)"/g),
].map((m) => m[1]);

const errors = [];

if (slugMatches.length === 0) {
  errors.push("No hardware project slugs found in src/data/projects.ts.");
}

const seenSlugs = new Set();
for (const slug of slugMatches) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    errors.push(`Invalid slug format: "${slug}"`);
  }
  if (seenSlugs.has(slug)) {
    errors.push(`Duplicate slug found: "${slug}"`);
  }
  seenSlugs.add(slug);
}

for (const imgPath of new Set(imageMatches)) {
  const fullPath = path.join(publicDir, imgPath.replace(/^\//, ""));
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing image file in public/: ${imgPath}`);
  }
}

if (errors.length > 0) {
  console.error("Project catalog validation failed:\n" + errors.map((e) => `- ${e}`).join("\n"));
  process.exit(1);
}

console.log(
  `Validated ${slugMatches.length} hardware projects and ${new Set(imageMatches).size} local image assets.`
);
