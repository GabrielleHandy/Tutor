import { watch} from "node:fs";
import { join } from "node:path";
import {readFile, stat, writeFile, rename} from "node:fs/promises";
import { reviewFile } from "./llm";
import { isValidCaseUpdate } from "./validate";

const dirPath = process.argv[2];
if (!dirPath) {
    console.error("Please provide a directory path as an argument.");
    console.error("Usage: node watch.ts <directory-path>");
    process.exit(1);
}
const IGNORED = new Set([".git", "node_modules"]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let isRunning = false;
const clearTimer = (filename: string) => {
        clearTimeout(timers.get(filename));
        timers.delete(filename);
    };
const isFile = (filePath: string) => stat(filePath).then(stats => stats.isFile()).catch((err: any) =>  { console.error(err.message); throw err; });
const pending= new Set<string>();

async function processFile(filename: string) {
    if (isRunning) {
            console.log("Already running. Skipping this event.");
            pending.add(filename);
            return;
        }
    isRunning = true;
    let isFileResult = false;
    const filePath = join(dirPath, filename);
    try {
        isFileResult = await isFile(filePath);
        if (!isFileResult) return;
        const content = await readFile(filePath, "utf8");
        const { reviewBlock, updateContent } = await reviewFile(filename, content);
      
        if(updateContent?.trim()) {
        if (isValidCaseUpdate(updateContent)) {
            await writeFile("caseTemp.md", updateContent, "utf8");
            await rename("caseTemp.md", "case.md");

            console.log("case.md updated with new clues.");
        }else {
            console.warn("The proposed update is invalid. case.md was not updated.");
        }}
        console.log(`Review for ${filename}:\n${reviewBlock}`);
    
    } catch (err: any) {
        console.error(err.message);   
        return;
    } finally {
        isRunning = false;
        clearTimer(filename);
        const next = pending.values().next().value;
        if (next) {
        pending.delete(next);
        processFile(next);
    }
    }
}

watch(dirPath, { recursive: true }, (eventType, filename) => {
    if (!filename) return;
    if (filename.split(/[\\/]/).some((part) => IGNORED.has(part))) return;
    clearTimeout(timers.get(filename));
    timers.set(filename, setTimeout(async () => {
        await processFile(filename);
    }, 300));  

});