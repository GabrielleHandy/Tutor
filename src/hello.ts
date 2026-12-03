import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt } from "./prompt";

const client = new Anthropic();

async function main() {

let systemPrompt = await buildSystemPrompt("vesper");

const response = await client.messages.create({
    messages: [{ role: "user", content: "I just woke up. Where is everyone?" }],
    model: "claude-haiku-5-5",
    max_tokens: 2000,
    system: systemPrompt
});
if (response.stop_reason === "max_tokens") {
    console.warn("Cassia was cut off. Raise max_tokens.");
}
for(const content of response.content) {
    if(content.type === "text") {
        console.log(content.text);
    }else {
        console.log(content);
    }
}


}
main().catch(console.error);