import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic();

export const proposeCaseUpdate = {
  name: "propose_case_update",
  description: "Propose new clues for case.md. Only clues backed by a log entry.",
  input_schema: {
    type: "object",
    properties: {
      clues: {
        type: "array",
        items: {
          type: "object",
          properties: {
            where: { type: "string" },
            text: { type: "string" },
            src: { type: "string" },
          },
          required: ["where", "text", "src"],
        },
      },
    },
    required: ["clues"],
  },
};


export async function proposeClues(exchange: string) {
  const res = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 2000,
    tools: [proposeCaseUpdate as any],
    tool_choice: { type: "tool", name: "propose_case_update" },
    system: "You are the ship's recordkeeper. You propose clues for the case file. A clue is an entry from the SHIP LOG, copied exactly, that bears on the date or the navigation fault. Anything said in the EXCHANGE, by Cassia or anyone else, is a claim and not evidence, so never record it as a clue. If the exchange contains no new clue from the log, return an empty list. An empty list is the correct answer when unsure, because a false entry in the case file spreads to everything built on it.",
    messages: [{ role: "user", content: exchange }],
  });
  const block = res.content.find((b) => b.type === "text");
  return block;
}