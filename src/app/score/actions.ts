"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { saveScore, SCORE_CRITERIA, type ScoreInput } from "@/lib/scores";
import { requireAdmin } from "@/lib/auth";
import { done, fail, type ActionResult } from "@/lib/action-result";

function readScores(formData: FormData): ScoreInput {
  const input: ScoreInput = { note: String(formData.get("note") ?? "") };

  for (const c of SCORE_CRITERIA) {
    const raw = String(formData.get(c.key) ?? "");
    if (raw === "") {
      input[c.key] = null;
      continue;
    }
    const n = Number(raw);
    input[c.key] = Number.isFinite(n) ? Math.min(10, Math.max(0, n)) : null;
  }
  return input;
}

export async function scoreAction(formData: FormData): Promise<ActionResult> {
  const turnId = Number(formData.get("turnId"));
  if (!Number.isInteger(turnId)) return fail("채점할 질의를 찾을 수 없습니다.");

  const user = await requireAdmin();
  await saveScore(turnId, user.id, readScores(formData));

  const chatId = Number(formData.get("chatId"));
  if (Number.isInteger(chatId)) {
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      select: { publicId: true },
    });
    if (chat) revalidatePath(`/c/${chat.publicId}`);
  }
  revalidatePath("/history");
  revalidatePath("/score");
  return done("채점을 저장했습니다.");
}
