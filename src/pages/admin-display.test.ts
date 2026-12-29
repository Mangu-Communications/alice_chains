/**
 * ADMIN-UI — Tests for the admin display helpers.
 */
import { describe, expect, it } from "vitest";
import {
  memberStatus,
  memberInitial,
  auditActorLabel,
  auditTargetLabel,
  auditOutcomeVariant,
  paginationRange,
  canDeactivateMember,
} from "./admin-display";

describe("memberStatus", () => {
  it("returns 'deletion-pending' when deletionRequestedAt is set", () => {
    expect(
      memberStatus({
        deactivatedAt: new Date(),
        deletionRequestedAt: new Date(),
      }),
    ).toBe("deletion-pending");
  });

  it("returns 'deactivated' when only deactivatedAt is set", () => {
    expect(
      memberStatus({ deactivatedAt: new Date(), deletionRequestedAt: null }),
    ).toBe("deactivated");
  });

  it("returns 'active' when neither is set", () => {
    expect(
      memberStatus({ deactivatedAt: null, deletionRequestedAt: null }),
    ).toBe("active");
  });

  it("prioritises deletion-pending over deactivated", () => {
    expect(
      memberStatus({
        deactivatedAt: "2024-01-01",
        deletionRequestedAt: "2024-02-01",
      }),
    ).toBe("deletion-pending");
  });
});

describe("memberInitial", () => {
  it("extracts the uppercase first character from a name", () => {
    expect(memberInitial("alice")).toBe("A");
    expect(memberInitial("Bob")).toBe("B");
  });

  it("returns '?' for null or empty names", () => {
    expect(memberInitial(null)).toBe("?");
    expect(memberInitial("")).toBe("?");
  });
});

describe("auditActorLabel", () => {
  it("formats a user id with #", () => {
    expect(auditActorLabel(42)).toBe("#42");
  });

  it("returns 'System' for null actor", () => {
    expect(auditActorLabel(null)).toBe("System");
  });
});

describe("auditTargetLabel", () => {
  it("formats a user id with #", () => {
    expect(auditTargetLabel(7)).toBe("#7");
  });

  it("returns an em-dash for null target", () => {
    expect(auditTargetLabel(null)).toBe("—");
  });
});

describe("auditOutcomeVariant", () => {
  it("maps success to 'outline'", () => {
    expect(auditOutcomeVariant("success")).toBe("outline");
  });

  it("maps anything else to 'destructive'", () => {
    expect(auditOutcomeVariant("failure")).toBe("destructive");
    expect(auditOutcomeVariant("error")).toBe("destructive");
  });
});

describe("paginationRange", () => {
  it("computes a '1–50' label for the first full page", () => {
    expect(paginationRange(0, 50, 50)).toBe("1–50");
  });

  it("adjusts for the second page", () => {
    expect(paginationRange(1, 50, 50)).toBe("51–100");
  });

  it("handles a partial last page", () => {
    expect(paginationRange(2, 50, 13)).toBe("101–113");
  });
});

describe("canDeactivateMember", () => {
  it("allows deactivating a different member", () => {
    expect(canDeactivateMember(2, 1)).toBe(true);
  });

  it("prevents deactivating yourself", () => {
    expect(canDeactivateMember(1, 1)).toBe(false);
  });

  it("allows when selfId is undefined (guard still runs server-side)", () => {
    expect(canDeactivateMember(5, undefined)).toBe(true);
  });
});
