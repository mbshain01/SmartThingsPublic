import { getHelper, type Helper } from "./helpers";

export type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export type AiResult = {
  content: string;
  mode: "live" | "sample";
};

function sampleReply(helper: Helper, userMessage: string, brainContext: string): string {
  const snippet = userMessage.trim().slice(0, 120) || "your request";
  const brainNote = brainContext
    ? `\n\nUsing Brain context:\n${brainContext.slice(0, 280)}${brainContext.length > 280 ? "…" : ""}`
    : "\n\n_No Brain entries yet — add brand docs in Brain for sharper replies._";

  if (helper.id === "forge") {
    return [
      `Here's a starter blueprint for **${snippet}** (sample mode — add an OpenAI key for live generation).`,
      "",
      "### Product name",
      "Working title derived from your prompt",
      "",
      "### Data model",
      "- `users` — identity, role, plan",
      "- `workspaces` — tenant + settings",
      "- `records` — core domain objects with status + owner",
      "",
      "### Pages",
      "1. Marketing landing",
      "2. Auth + onboarding",
      "3. Dashboard with primary list",
      "4. Detail + create/edit flow",
      "5. Settings",
      "",
      "### First sprint",
      "Ship auth, the core CRUD path, and one AI-assisted action.",
      brainNote,
    ].join("\n");
  }

  return [
    `**${helper.name}** here — ${helper.role.toLowerCase()} take on: _${snippet}_`,
    "",
    "### Recommendation",
    `Lead with one clear outcome, then support it with ${helper.skills[0]?.toLowerCase() ?? "focused"} work. Keep the first deliverable shippable in under a day.`,
    "",
    "### Draft outline",
    `1. Clarify the audience and success metric for this ${helper.role.toLowerCase()} task.`,
    "2. Produce a first version that matches your brand voice from Brain.",
    "3. Package next actions your team can execute without more meetings.",
    "",
    "### Next message",
    "Tell me the channel, audience, and deadline — I'll tighten this into a finished draft.",
    brainNote,
    "",
    "_Running on sample data. Connect OpenAI in secrets for live Brigade replies._",
  ].join("\n");
}

export async function generateHelperReply(opts: {
  helperId: string;
  messages: ChatMessage[];
  brainContext: string;
}): Promise<AiResult> {
  const helper = getHelper(opts.helperId);
  if (!helper) {
    return { content: "Unknown helper.", mode: "sample" };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  const lastUser =
    [...opts.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (!apiKey) {
    return {
      content: sampleReply(helper, lastUser, opts.brainContext),
      mode: "sample",
    };
  }

  const system = [
    helper.systemPrompt,
    "You work inside Brigade, a multi-platform AI workforce app.",
    "Use the Brain context when relevant. Be concrete and useful.",
    opts.brainContext
      ? `Brain context:\n${opts.brainContext.slice(0, 6000)}`
      : "Brain context is empty.",
  ].join("\n\n");

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: system },
          ...opts.messages.map((m) => ({
            role: m.role === "system" ? "user" : m.role,
            content: m.content,
          })),
        ],
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("openai_error", res.status, detail.slice(0, 200));
      return {
        content: sampleReply(helper, lastUser, opts.brainContext),
        mode: "sample",
      };
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return {
        content: sampleReply(helper, lastUser, opts.brainContext),
        mode: "sample",
      };
    }
    return { content, mode: "live" };
  } catch (error) {
    console.error("openai_fetch_failed", error instanceof Error ? error.message : "unknown");
    return {
      content: sampleReply(helper, lastUser, opts.brainContext),
      mode: "sample",
    };
  }
}

export function buildAppBlueprint(prompt: string): {
  name: string;
  summary: string;
  pages: { path: string; title: string; story: string }[];
  models: { name: string; fields: string[] }[];
  stack: string[];
} {
  const cleaned =
    prompt
      .split(/[.!?\n]/)[0]
      ?.replace(/^(build|create|make|i want|an?)\s+/i, "")
      .trim() || "Untitled App";
  const words = cleaned.split(/\s+/).slice(0, 5).join(" ");
  const nameGuess = words.length > 42 ? `${words.slice(0, 39).trim()}…` : words;

  return {
    name: nameGuess.replace(/^\w/, (c) => c.toUpperCase()),
    summary: `Generated blueprint for: ${prompt.slice(0, 220)}`,
    pages: [
      {
        path: "/",
        title: "Landing",
        story: "Visitor understands the product and starts signup.",
      },
      {
        path: "/app",
        title: "Dashboard",
        story: "Signed-in user sees primary objects and status.",
      },
      {
        path: "/app/new",
        title: "Create",
        story: "User creates a new core record with validation.",
      },
      {
        path: "/app/[id]",
        title: "Detail",
        story: "User reviews and updates a single record.",
      },
      {
        path: "/settings",
        title: "Settings",
        story: "User manages workspace preferences and billing.",
      },
    ],
    models: [
      {
        name: "Workspace",
        fields: ["id", "name", "plan", "createdAt"],
      },
      {
        name: "Member",
        fields: ["id", "workspaceId", "email", "role"],
      },
      {
        name: "Record",
        fields: ["id", "workspaceId", "title", "status", "ownerId", "createdAt"],
      },
    ],
    stack: ["Next.js", "Postgres", "Cursor identity", "AI actions"],
  };
}
