/**
 * ADMIN-UI — Pure display helpers for the /admin page, extracted for testing.
 */

// ── Member status ──────────────────────────────────────────────────────────

export type MemberStatus = "deletion-pending" | "deactivated" | "active";

export function memberStatus(member: {
  deactivatedAt: unknown;
  deletionRequestedAt: unknown;
}): MemberStatus {
  if (member.deletionRequestedAt) return "deletion-pending";
  if (member.deactivatedAt) return "deactivated";
  return "active";
}

// ── Audit actor / target labels ────────────────────────────────────────────

export function auditActorLabel(actorId: number | null): string {
  return actorId != null ? `#${actorId}` : "System";
}

export function auditTargetLabel(targetUserId: number | null): string {
  return targetUserId != null ? `#${targetUserId}` : "—";
}

// ── Audit outcome variant ──────────────────────────────────────────────────

export type OutcomeVariant = "outline" | "destructive";

export function auditOutcomeVariant(outcome: string): OutcomeVariant {
  return outcome === "success" ? "outline" : "destructive";
}

// ── Member initials for avatar ─────────────────────────────────────────────

export function memberInitial(name: string | null): string {
  return name?.charAt(0).toUpperCase() || "?";
}

// ── Pagination range text ──────────────────────────────────────────────────

export function paginationRange(
  page: number,
  pageSize: number,
  currentCount: number,
): string {
  return `${page * pageSize + 1}–${page * pageSize + currentCount}`;
}

// ── Can deactivate guard ───────────────────────────────────────────────────

export function canDeactivateMember(
  memberId: number,
  selfId: number | undefined,
): boolean {
  return memberId !== selfId;
}
