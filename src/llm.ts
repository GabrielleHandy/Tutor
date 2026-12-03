import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt } from "./prompt";

const client = new Anthropic();
const updateCaseTool:Anthropic.Tool = {
    name: "update_case",
    description: "Update the case.md file with new clues. Only clues backed by a log entry. The content is the full new case.md file, not just the new clues. Only update the case.md file if the content is valid and contains new clues. If the content is invalid or does not contain new clues, do not update the case.md file.",
    input_schema: {
        type: "object",
        properties: {content: {type: "string"}},
        required: ["content"],
    },
};
export async function reviewFile(filename: string, content: string){
    let systemPrompt = await buildSystemPrompt("vesper");
    
    const response = await client.messages.create({
        messages: [{ role: "user", content: content }],
        model: "claude-haiku-5-5",
        max_tokens: 2000,
        system: systemPrompt,
        tools: [updateCaseTool]
    });
    if (response.stop_reason === "max_tokens") {
        console.warn("Cassia was cut off. Raise max_tokens.");
    }
    let updateBlock = response.content.find((b) => b.type === "tool_use" && b.name === "update_case");
    let updateContent: string | undefined;
    if(updateBlock?.type === "tool_use" &&  typeof updateBlock.input === "object" && updateBlock.input !== null && "content" in updateBlock.input && typeof updateBlock.input.content === "string") {
        updateContent = updateBlock.input?.content;
    }
    let reviewBlock = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n")
    if(updateContent && updateBlock?.type === "tool_use") {
        let messages: Anthropic.MessageParam[] = [{ role: "user", content: content }, { role: "assistant", content: response.content }, { role: "user", content: [{ type: "tool_result", tool_use_id: updateBlock?.id, content: "case.md updated" }] }];
        
        let fullResponse = await client.messages.create({
        messages: messages,
        model: "claude-haiku-5-5",
        max_tokens: 2000,
        system: systemPrompt,
        tools: [updateCaseTool]
    });
        let finalReviewBlock = fullResponse.content.filter((b) => b.type === "text").map((b) => b.text).join("\n")
        reviewBlock = finalReviewBlock;
    }
   
    return { reviewBlock, updateContent }

}
