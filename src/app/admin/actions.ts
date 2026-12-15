"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { recordAudit, roleLabel, ROLES, type Role } from "@/lib/admin";
import { requireAdmin, requireMember } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { done, fail, type ActionResult } from "@/lib/action-result";

function toRole(value: FormDataEntryValue | null): Role {
  return ROLES.find((r) => r.value === value)?.value ?? "user";
}

export async function createUserAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const loginId = String(formData.get("loginId") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !name || !loginId || !password)
    return fail("이름, 아이디, 이메일, 초기 비밀번호를 모두 입력해 주세요.");

  const actor = await requireAdmin();
  const existing = await prisma.member.findFirst({
    where: { OR: [{ email }, { loginId }] },
  });
  if (existing) return fail("이미 있는 아이디 또는 이메일입니다.");

  const member = await prisma.member.create({
    data: {
      email,
      name,
      role: toRole(formData.get("role")),
      loginId,
      passwordHash: await hashPassword(password),
    },
  });
  await recordAudit(actor.id, "user.create", member.email, member.role);
  revalidatePath("/admin/users");
  return done(`${member.name} 계정을 추가했습니다.`);
}

export async function resetPasswordAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!id || !password) return fail("새 비밀번호를 입력해 주세요.");

  const actor = await requireAdmin();
  const target = await prisma.member.findUnique({ where: { id } });
  if (!target) return fail("계정을 찾을 수 없습니다. 새로고침 후 다시 시도해 주세요.");

  await prisma.member.update({
    where: { id },
    data: { passwordHash: await hashPassword(password) },
  });
  /// 비밀번호가 바뀌면 기존 세션은 끊는다. 유출됐을 때 되돌리는 수단이 이것뿐이다.
  await prisma.session.deleteMany({ where: { memberId: id } });

  await recordAudit(actor.id, "user.password", target.email);
  revalidatePath("/admin/users");
  return done(`${target.name}의 비밀번호를 재설정했습니다. 기존 로그인 세션은 모두 종료됩니다.`);
}

export async function updateUserRoleAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return fail("계정을 찾을 수 없습니다.");

  const actor = await requireAdmin();
  const role = toRole(formData.get("role"));
  const before = await prisma.member.findUnique({ where: { id } });
  if (!before) return fail("계정을 찾을 수 없습니다. 새로고침 후 다시 시도해 주세요.");
  if (before.role === role) return fail("이미 같은 권한입니다.");

  await prisma.member.update({ where: { id }, data: { role } });
  await recordAudit(
    actor.id,
    "user.role",
    before.email,
    `${before.role} → ${role}`,
  );
  revalidatePath("/admin/users");
  return done(`권한을 변경했습니다. ${before.name}: ${roleLabel(role)}`);
}

export async function deleteUserAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return fail("계정을 찾을 수 없습니다.");

  const actor = await requireAdmin();
  if (actor.id === id) return fail("본인 계정은 삭제할 수 없습니다.");

  const target = await prisma.member.findUnique({
    where: { id },
    include: { _count: { select: { chats: true, scores: true } } },
  });
  if (!target) return fail("계정을 찾을 수 없습니다. 새로고침 후 다시 시도해 주세요.");
  /// 대화나 채점이 달린 계정은 지우지 않는다. 이력이 끊긴다.
  if (target._count.chats > 0 || target._count.scores > 0)
    return fail("대화나 채점이 있는 계정은 삭제할 수 없습니다.");

  /// Session은 onDelete: Cascade라 계정과 함께 사라진다 — 지우는 순간 로그아웃된다.
  await prisma.member.delete({ where: { id } });
  await recordAudit(actor.id, "user.delete", target.email);
  revalidatePath("/admin/users");
  return done(`${target.name} 계정을 삭제했습니다.`);
}

export async function createCompanyAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return fail("식별자와 회원사 이름을 입력해 주세요.");
  if (!/^[a-z0-9-]+$/.test(id))
    return fail("식별자는 영소문자, 숫자, -만 쓸 수 있습니다.");

  const actor = await requireAdmin();
  const existing = await prisma.company.findUnique({ where: { id } });
  if (existing) return fail("이미 있는 식별자입니다.");

  await prisma.company.create({ data: { id, name } });
  await recordAudit(actor.id, "company.create", id, name);
  revalidatePath("/admin/companies");
  return done(`${name} 회원사를 추가했습니다.`);
}

export async function renameCompanyAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return fail("회원사 이름을 입력해 주세요.");

  const actor = await requireAdmin();
  const before = await prisma.company.findUnique({ where: { id } });
  if (!before) return fail("회원사를 찾을 수 없습니다. 새로고침 후 다시 시도해 주세요.");
  if (before.name === name) return fail("변경된 내용이 없습니다.");

  await prisma.company.update({ where: { id }, data: { name } });
  await recordAudit(actor.id, "company.rename", id, `${before.name} → ${name}`);
  revalidatePath("/admin/companies");
  return done(`회원사 이름을 변경했습니다. ${before.name} → ${name}`);
}

export async function deleteCompanyAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return fail("회원사를 찾을 수 없습니다.");

  const actor = await requireAdmin();
  const target = await prisma.company.findUnique({
    where: { id },
    include: { _count: { select: { chats: true } } },
  });
  if (!target) return fail("회원사를 찾을 수 없습니다. 새로고침 후 다시 시도해 주세요.");
  if (target._count.chats > 0) return fail("대화가 있는 회원사는 삭제할 수 없습니다.");

  await prisma.company.delete({ where: { id } });
  await recordAudit(actor.id, "company.delete", id, target.name);
  revalidatePath("/admin/companies");
  return done(`${target.name} 회원사를 삭제했습니다.`);
}

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return fail("이름을 입력해 주세요.");

  /// 자기 이름을 바꾸는 것이라 관리자가 아니어도 된다.
  const member = await requireMember();
  if (member.name === name) return fail("변경된 내용이 없습니다.");

  await prisma.member.update({ where: { id: member.id }, data: { name } });
  await recordAudit(
    member.id,
    "profile.rename",
    member.email,
    `${member.name} → ${name}`,
  );
  revalidatePath("/settings");
  return done("이름을 저장했습니다.");
}
