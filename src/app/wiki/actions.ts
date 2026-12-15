"use server";

import { revalidatePath } from "next/cache";
import { restoreRevision, saveWikiDoc } from "@/lib/wiki";
import { recordAudit } from "@/lib/admin";
import { requireMember } from "@/lib/auth";
import { done, fail, type ActionResult } from "@/lib/action-result";

export async function saveDocAction(formData: FormData): Promise<ActionResult> {
  const slug = String(formData.get("slug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const body = String(formData.get("body") ?? "");
  if (!slug || !title || !category) return fail("제목과 카테고리를 입력해 주세요.");

  const user = await requireMember();
  const saved = await saveWikiDoc(slug, user.id, { title, category, body });
  if (!saved) return fail("저장하지 못했습니다. 문서가 바뀌었는지 새로고침 후 확인해 주세요.");

  await recordAudit(user.id, "wiki.edit", slug, title);
  revalidatePath("/wiki", "layout");
  return done("문서를 저장했습니다.");
}

export async function restoreRevisionAction(formData: FormData): Promise<ActionResult> {
  const id = Number(formData.get("revisionId"));
  if (!Number.isInteger(id)) return fail("되돌릴 수정 이력을 찾을 수 없습니다.");

  const user = await requireMember();
  const restored = await restoreRevision(id, user.id);
  if (!restored) return fail("되돌리지 못했습니다. 새로고침 후 다시 시도해 주세요.");

  await recordAudit(user.id, "wiki.restore", restored.slug, restored.title);
  revalidatePath("/wiki", "layout");
  return done("선택한 수정 이력으로 되돌렸습니다.");
}
