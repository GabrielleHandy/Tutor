import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt } from "./prompt";
import { isValidCaseUpdate } from "./validate";

const client = new Anthropic({
    maxRetries: 2,
    timeout: 30_000
});
const updateCaseTool:Anthropic.Tool = {
    name: "update_case",
    description: "Update the case.md file with new clues. Only clues backed by a log entry. The content is the full new case.md file, not just the new clues. Only update the case.md file if the content is valid and contains new clues. If the content is invalid or does not contain new clues, do not update the case.md file.",
    input_schema: {
        type: "object",
        properties: {content: {type: "string"}},
        required: ["content"],
    },
};
const TOTAL_TOKENS = {input: 0, output: 0, total: 0};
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
    let inputTokens = response.usage.input_tokens;
    let outputTokens = response.usage.output_tokens;
    TOTAL_TOKENS.input += inputTokens;
    TOTAL_TOKENS.output += outputTokens;
    TOTAL_TOKENS.total += inputTokens + outputTokens;
    let reviewBlock = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n")
    if(updateContent && updateBlock?.type === "tool_use") {
       
        let isValid = isValidCaseUpdate(updateContent);
        if(!isValid) {
            console.warn("The proposed update is invalid. case.md was not updated.");
            updateContent = undefined;
        }
        let messages: Anthropic.MessageParam[] = [{ role: "user", content: content }, { role: "assistant", content: response.content }, { role: "user", content: [{ type: "tool_result", tool_use_id: updateBlock?.id, content: isValid ? "case.md updated" : "Invalid case update", is_error: !isValid }] }];
        
        let fullResponse = await client.messages.create({
        messages: messages,
        model: "claude-haiku-5-5",
        max_tokens: 2000,
        system: systemPrompt,
        tools: [updateCaseTool]
    });

        TOTAL_TOKENS.input += fullResponse.usage.input_tokens;
        TOTAL_TOKENS.output += fullResponse.usage.output_tokens;
        TOTAL_TOKENS.total += fullResponse.usage.input_tokens + fullResponse.usage.output_tokens;
        let finalReviewBlock = fullResponse.content.filter((b) => b.type === "text").map((b) => b.text).join("\n")
        reviewBlock = finalReviewBlock;
    }
    console.log(`Tokens - Input: ${TOTAL_TOKENS.input}, Output: ${TOTAL_TOKENS.output}, Total: ${TOTAL_TOKENS.total}`);
    return { reviewBlock, updateContent }

}

