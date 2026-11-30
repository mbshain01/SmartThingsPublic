import Link from "next/link";
import { notFound } from "next/navigation";
import { HelperChat } from "@/components/HelperChat";
import { getHelper } from "@/lib/helpers";

export default async function HelperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const helper = getHelper(id);
  if (!helper) notFound();

  return (
    <div>
      <div className="mb-3">
        <Link
          href="/workspace"
          className="text-sm font-semibold text-[var(--teal)] hover:underline"
        >
          ← All employees
        </Link>
      </div>
      <HelperChat helper={helper} />
    </div>
  );
}
