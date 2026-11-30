import { randomUUID } from "node:crypto";
import { requireIdentity } from "../../../../cursor/identity";
import { generateHelperReply } from "@/lib/ai";
import { sql } from "@/lib/db";
import { getHelper } from "@/lib/helpers";

export const dynamic = "force-dynamic";

type AutomationRow = {
  id: string;
  helper_id: string;
  name: string;
  prompt: string;
  schedule: string;
  enabled: boolean;
  last_run_at: string | Date | null;
  last_result: string | null;
  created_at: string | Date;
};

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const rows = await sql<AutomationRow>(
    `select id, helper_id, name, prompt, schedule, enabled, last_run_at, last_result, created_at
     from automations
     where owner_sub = $1
     order by created_at desc`,
    [identity.sub],
  );

  return Response.json(
    {
      automations: rows.map((r) => ({
        id: r.id,
        helperId: r.helper_id,
        name: r.name,
        prompt: r.prompt,
        schedule: r.schedule,
        enabled: r.enabled,
        lastRunAt: r.last_run_at,
        lastResult: r.last_result,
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
    helperId?: string;
    name?: string;
    prompt?: string;
    schedule?: string;
    action?: "create" | "run";
    id?: string;
  } | null;

  if (body?.action === "run") {
    const id = body.id?.trim() ?? "";
    const existing = (
      await sql<AutomationRow>(
        `select id, helper_id, name, prompt, schedule, enabled, last_run_at, last_result, created_at
         from automations where id = $1 and owner_sub = $2`,
        [id, identity.sub],
      )
    )[0];
    if (!existing) {
      return Response.json({ error: "not_found" }, { status: 404 });
    }

    const brain = await sql<{ title: string; content: string }>(
      `select title, content from brain_entries
       where owner_sub = $1 order by created_at desc limit 12`,
      [identity.sub],
    );
    const brainContext = brain
      .map((b) => `## ${b.title}\n${b.content}`)
      .join("\n\n");

    const reply = await generateHelperReply({
      helperId: existing.helper_id,
      brainContext,
      messages: [{ role: "user", content: existing.prompt }],
    });

    await sql(
      `update automations
       set last_run_at = now(), last_result = $1
       where id = $2 and owner_sub = $3`,
      [reply.content, id, identity.sub],
    );

    return Response.json(
      { id, result: reply.content, mode: reply.mode },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  const helperId = body?.helperId?.trim() ?? "";
  const name = body?.name?.trim() ?? "";
  const prompt = body?.prompt?.trim() ?? "";
  const schedule = (body?.schedule?.trim() || "daily").slice(0, 40);

  if (!getHelper(helperId) || !name || !prompt) {
    return Response.json({ error: "invalid_payload" }, { status: 400 });
  }
  if (name.length > 120 || prompt.length > 4000) {
    return Response.json({ error: "too_long" }, { status: 400 });
  }

  const id = randomUUID();
  await sql(
    `insert into automations (id, owner_sub, helper_id, name, prompt, schedule)
     values ($1, $2, $3, $4, $5, $6)`,
    [id, identity.sub, helperId, name, prompt, schedule],
  );

  return Response.json(
    { id, helperId, name, prompt, schedule, enabled: true },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return Response.json({ error: "id_required" }, { status: 400 });
  }

  await sql(`delete from automations where id = $1 and owner_sub = $2`, [
    id,
    identity.sub,
  ]);

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "private, no-store" },
  });
}
