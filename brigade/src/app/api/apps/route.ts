import { randomUUID } from "node:crypto";
import { requireIdentity } from "../../../../cursor/identity";
import { buildAppBlueprint, generateHelperReply } from "@/lib/ai";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type AppRow = {
  id: string;
  name: string;
  prompt: string;
  blueprint: unknown;
  created_at: string | Date;
};

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const rows = await sql<AppRow>(
    `select id, name, prompt, blueprint, created_at
     from app_projects
     where owner_sub = $1
     order by created_at desc`,
    [identity.sub],
  );

  return Response.json(
    {
      projects: rows.map((r) => ({
        id: r.id,
        name: r.name,
        prompt: r.prompt,
        blueprint: r.blueprint,
        createdAt: r.created_at,
      })),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const body = (await request.json().catch(() => null)) as {
    prompt?: string;
  } | null;

  const prompt = body?.prompt?.trim() ?? "";
  if (!prompt || prompt.length > 4000) {
    return Response.json({ error: "invalid_prompt" }, { status: 400 });
  }

  const blueprint = buildAppBlueprint(prompt);
  const brain = await sql<{ title: string; content: string }>(
    `select title, content from brain_entries
     where owner_sub = $1 order by created_at desc limit 8`,
    [identity.sub],
  );
  const brainContext = brain
    .map((b) => `## ${b.title}\n${b.content}`)
    .join("\n\n");

  const narrative = await generateHelperReply({
    helperId: "forge",
    brainContext,
    messages: [
      {
        role: "user",
        content: `Create a concise implementation plan for this app idea:\n${prompt}`,
      },
    ],
  });

  const enriched = {
    ...blueprint,
    plan: narrative.content,
    mode: narrative.mode,
  };

  const id = randomUUID();
  await sql(
    `insert into app_projects (id, owner_sub, name, prompt, blueprint)
     values ($1, $2, $3, $4, $5)`,
    [id, identity.sub, blueprint.name, prompt, JSON.stringify(enriched)],
  );

  return Response.json(
    { id, name: blueprint.name, prompt, blueprint: enriched },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}
