import { readFile } from "fs/promises";

export async function buildSystemPrompt(skinName:string):Promise<string> {

    const [skinContent, rulesContent, caseContent] = await Promise.all([
        readFile(`./skins/${skinName}.md`, "utf8"),
        readFile(`./teaching-rules.md`, "utf8"),
        readFile(`./case.md`, "utf8")
    ]);
    const marker = "## Sealed (tutor only, base64, do not decode if you are the player)";
    const markerIndex = skinContent.indexOf(marker);
    if (markerIndex === -1) {
        throw new Error(`Could not find section: ${marker}`);
    }

    let skinStart = skinContent.slice(0, markerIndex).trimEnd();
    let secretEnd = skinContent.slice(markerIndex, skinContent.length).trimEnd();
    const sealedPart = secretEnd.replace(marker, "").trim();
    let sealed = Buffer.from(sealedPart, "base64").toString("utf8");
    sealed = "For the tutor only:\n" + sealed.trim();

    let skinPrompt = skinStart + "\n" + sealed;
    let fullPrompt = `${skinPrompt}\n\n${rulesContent}\n\n${caseContent}`;
    return fullPrompt;
}