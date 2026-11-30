import { randomUUID } from "node:crypto";
import { requireIdentity } from "../../../../cursor/identity";
import { generateHelperReply } from "@/lib/ai";
import { sql } from "@/lib/db";
import { getHelper } from "@/lib/helpers";

export const dynamic = "force-dynamic";

type ConversationRow = { id: string; title: string };
type MessageRow = {
  id: string;
  role: string;
  content: string;
  created_at: string | Date;
};
type BrainRow = { title: string; content: string };

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const { searchParams } = new URL(request.url);
  const helperId = searchParams.get("helperId")?.trim() ?? "";
  const conversationId = searchParams.get("conversationId")?.trim() ?? "";

  if (!getHelper(helperId)) {
    return Response.json({ error: "unknown_helper" }, { status: 404 });
  }

  let conversation: ConversationRow | undefined;
  if (conversationId) {
    conversation = (
      await sql<ConversationRow>(
        `select id, title from conversations
         where id = $1 and owner_sub = $2 and helper_id = $3`,
        [conversationId, identity.sub, helperId],
      )
    )[0];
  } else {
    conversation = (
      await sql<ConversationRow>(
        `select id, title from conversations
         where owner_sub = $1 and helper_id = $2
         order by updated_at desc
         limit 1`,
        [identity.sub, helperId],
      )
    )[0];
  }

  if (!conversation) {
    return Response.json(
      { conversationId: null, messages: [] },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  const messages = await sql<MessageRow>(
    `select id, role, content, created_at
     from messages
     where conversation_id = $1
     order by created_at asc`,
    [conversation.id],
  );

  return Response.json(
    {
      conversationId: conversation.id,
      title: conversation.title,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.created_at,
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
    conversationId?: string;
    message?: string;
  } | null;

  const helperId = body?.helperId?.trim() ?? "";
  const message = body?.message?.trim() ?? "";
  let conversationId = body?.conversationId?.trim() || "";

  if (!getHelper(helperId)) {
    return Response.json({ error: "unknown_helper" }, { status: 404 });
  }
  if (!message || message.length > 8000) {
    return Response.json({ error: "invalid_message" }, { status: 400 });
  }

  if (conversationId) {
    const owned = await sql<{ id: string }>(
      `select id from conversations
       where id = $1 and owner_sub = $2 and helper_id = $3`,
      [conversationId, identity.sub, helperId],
    );
    if (!owned[0]) {
      return Response.json({ error: "conversation_not_found" }, { status: 404 });
    }
  } else {
    conversationId = randomUUID();
    const title = message.slice(0, 60);
    await sql(
      `insert into conversations (id, owner_sub, helper_id, title)
       values ($1, $2, $3, $4)`,
      [conversationId, identity.sub, helperId, title],
    );
  }

  const userMessageId = randomUUID();
  await sql(
    `insert into messages (id, conversation_id, role, content)
     values ($1, $2, 'user', $3)`,
    [userMessageId, conversationId, message],
  );

  const history = await sql<MessageRow>(
    `select id, role, content, created_at
     from messages
     where conversation_id = $1
     order by created_at asc
     limit 40`,
    [conversationId],
  );

  const brain = await sql<BrainRow>(
    `select title, content from brain_entries
     where owner_sub = $1
     order by created_at desc
     limit 12`,
    [identity.sub],
  );
  const brainContext = brain
    .map((b) => `## ${b.title}\n${b.content}`)
    .join("\n\n");

  const reply = await generateHelperReply({
    helperId,
    brainContext,
    messages: history
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
  });

  const assistantId = randomUUID();
  await sql(
    `insert into messages (id, conversation_id, role, content)
     values ($1, $2, 'assistant', $3)`,
    [assistantId, conversationId, reply.content],
  );
  await sql(`update conversations set updated_at = now() where id = $1`, [
    conversationId,
  ]);

  return Response.json(
    {
      conversationId,
      mode: reply.mode,
      message: {
        id: assistantId,
        role: "assistant",
        content: reply.content,
      },
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
