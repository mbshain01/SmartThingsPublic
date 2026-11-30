import { randomUUID } from "node:crypto";
import { requireIdentity } from "../../../../cursor/identity";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type BrainRow = {
  id: string;
  title: string;
  content: string;
  kind: string;
  created_at: string | Date;
};

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const rows = await sql<BrainRow>(
    `select id, title, content, kind, created_at
     from brain_entries
     where owner_sub = $1
     order by created_at desc`,
    [identity.sub],
  );

  return Response.json(
    {
      entries: rows.map((r) => ({
        id: r.id,
        title: r.title,
        content: r.content,
        kind: r.kind,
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
    title?: string;
    content?: string;
    kind?: string;
  } | null;

  const title = body?.title?.trim() ?? "";
  const content = body?.content?.trim() ?? "";
  const kind = (body?.kind?.trim() || "note").slice(0, 40);

  if (!title || !content) {
    return Response.json({ error: "title_and_content_required" }, { status: 400 });
  }

  if (title.length > 160 || content.length > 20000) {
    return Response.json({ error: "too_long" }, { status: 400 });
  }

  const id = randomUUID();
  await sql(
    `insert into brain_entries (id, owner_sub, title, content, kind)
     values ($1, $2, $3, $4, $5)`,
    [id, identity.sub, title, content, kind],
  );

  return Response.json(
    { id, title, content, kind },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return Response.json({ error: "id_required" }, { status: 400 });
  }

  await sql(`delete from brain_entries where id = $1 and owner_sub = $2`, [
    id,
    identity.sub,
  ]);

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "private, no-store" },
  });
}
