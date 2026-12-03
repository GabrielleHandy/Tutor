import { readFile } from "node:fs/promises";
import { proposeClues } from "./updater";

async function main() {
  const log = await readFile("../vesper-case/ship-log.md", "utf8");
  const chat = process.argv[2] ?? "";
  const block = await proposeClues(`SHIP LOG:\n${log}\n\nEXCHANGE:\n${chat}`);
  console.log(JSON.stringify(block, null, 2));
}
main().catch(console.error);