/**
 * ADMIN-UI — Administration page for managing members and viewing audit logs.
 *
 * Built on the admin tRPC router from S-18. Only reachable by members whose
 * `role` is `'admin'`; the server re-checks on every procedure call regardless,
 * so the client guard is for UX, not security.
 */
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  Shield,
  ShieldOff,
  Users,
  ScrollText,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { t, formatMessageTimestamp } from "@/i18n";
import {
  memberStatus,
  memberInitial,
  auditActorLabel,
  auditTargetLabel,
  auditOutcomeVariant,
  paginationRange,
  canDeactivateMember,
} from "./admin-display";

type Tab = "members" | "audit";

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>("members");
  const [memberPage, setMemberPage] = useState(0);
  const PAGE_SIZE = 50;

  // ── Queries ─────────────────────────────────────────────────────────────

  const members = trpc.admin.listMembers.useQuery(
    { limit: PAGE_SIZE, offset: memberPage * PAGE_SIZE },
    { enabled: isAdmin }
  );

  const audit = trpc.admin.auditLog.useQuery(
    { limit: 100 },
    { enabled: isAdmin && tab === "audit" }
  );

  // ── Mutations ───────────────────────────────────────────────────────────

  const deactivate = trpc.admin.deactivateMember.useMutation({
    onSuccess: (data) => {
      toast.success(`Member ${data.deactivated} deactivated`);
      members.refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const reactivate = trpc.admin.reactivateMember.useMutation({
    onSuccess: (data) => {
      toast.success(`Member ${data.reactivated} reactivated`);
      members.refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  // ── Guard ───────────────────────────────────────────────────────────────

  if (!isAdmin) {
    return (
      <div className="h-screen w-full bg-background flex flex-col items-center justify-center gap-4">
        <Shield className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground">Administrator access required.</p>
        <Button variant="outline" onClick={() => navigate("/")}>
          Back to chat
        </Button>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="h-screen w-full bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-3 border-b border-border bg-card/30">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("a11y.back")}
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-bold text-lg">Administration</h1>
      </header>

      {/* Tab bar */}
      <div className="flex border-b border-border px-4">
        <button
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === "members"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setTab("members")}
        >
          <Users className="w-4 h-4" />
          Members
        </button>
        <button
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === "audit"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setTab("audit")}
        >
          <ScrollText className="w-4 h-4" />
          Audit log
        </button>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          {tab === "members" ? (
            <MemberList
              members={members.data}
              isLoading={members.isLoading}
              selfId={user?.id}
              onDeactivate={(userId) => deactivate.mutate({ userId })}
              onReactivate={(userId) => reactivate.mutate({ userId })}
              deactivating={deactivate.isPending}
              reactivating={reactivate.isPending}
              page={memberPage}
              pageSize={PAGE_SIZE}
              onPageChange={setMemberPage}
            />
          ) : (
            <AuditLog entries={audit.data} isLoading={audit.isLoading} />
          )}
        </div>
      </main>
    </div>
  );
}

// ── Member list ─────────────────────────────────────────────────────────────

type Member = {
  id: number;
  name: string | null;
  email: string | null;
  role: string;
  createdAt: Date | string | number;
  lastSignInAt: Date | string | number | null;
  deactivatedAt: Date | string | number | null;
  deletionRequestedAt: Date | string | number | null;
};

function MemberList({
  members,
  isLoading,
  selfId,
  onDeactivate,
  onReactivate,
  deactivating,
  reactivating,
  page,
  pageSize,
  onPageChange,
}: {
  members: Member[] | undefined;
  isLoading: boolean;
  selfId: number | undefined;
  onDeactivate: (userId: number) => void;
  onReactivate: (userId: number) => void;
  deactivating: boolean;
  reactivating: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  if (isLoading) {
    return (
      <div className="py-12 text-center">
        <Spinner className="w-6 h-6 mx-auto" />
      </div>
    );
  }

  if (!members || members.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No members found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px]">Member</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Last sign-in</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      {memberInitial(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-sm">
                    {member.name || "Unnamed"}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {member.email || "—"}
              </TableCell>
              <TableCell>
                <Badge
                  variant={member.role === "admin" ? "default" : "secondary"}
                  className="text-xs"
                >
                  {member.role}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatMessageTimestamp(member.createdAt)}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {member.lastSignInAt
                  ? formatMessageTimestamp(member.lastSignInAt)
                  : "Never"}
              </TableCell>
              <TableCell>
                <MemberStatusBadge member={member} />
              </TableCell>
              <TableCell className="text-right">
                {canDeactivateMember(member.id, selfId) && (
                  <>
                    {member.deactivatedAt ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={reactivating}
                        onClick={() => onReactivate(member.id)}
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Reactivate
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-destructive hover:text-destructive"
                        disabled={deactivating}
                        onClick={() => onDeactivate(member.id)}
                      >
                        <ShieldOff className="w-3.5 h-3.5" />
                        Deactivate
                      </Button>
                    )}
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-muted-foreground">
          Showing {paginationRange(page, pageSize, members.length)}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={members.length < pageSize}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function MemberStatusBadge({ member }: { member: Member }) {
  const status = memberStatus(member);
  if (status === "deletion-pending") {
    return (
      <Badge variant="destructive" className="text-xs">
        Deletion pending
      </Badge>
    );
  }
  if (status === "deactivated") {
    return (
      <Badge variant="secondary" className="text-xs">
        Deactivated
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="text-xs text-green-600 border-green-600/30">
      Active
    </Badge>
  );
}

// ── Audit log ───────────────────────────────────────────────────────────────

type AuditEntry = {
  id: number;
  actorId: number | null;
  action: string;
  targetUserId: number | null;
  outcome: string;
  detail: string | null;
  createdAt: Date | string | number;
};

function AuditLog({
  entries,
  isLoading,
}: {
  entries: AuditEntry[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="py-12 text-center">
        <Spinner className="w-6 h-6 mx-auto" />
      </div>
    );
  }

  if (!entries || entries.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No audit entries yet.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Timestamp</TableHead>
          <TableHead>Actor</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Target</TableHead>
          <TableHead>Outcome</TableHead>
          <TableHead>Detail</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <TableRow key={entry.id}>
            <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
              {formatMessageTimestamp(entry.createdAt)}
            </TableCell>
            <TableCell className="text-sm">
              {auditActorLabel(entry.actorId)}
            </TableCell>
            <TableCell>
              <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                {entry.action}
              </code>
            </TableCell>
            <TableCell className="text-sm">
              {auditTargetLabel(entry.targetUserId)}
            </TableCell>
            <TableCell>
              <Badge
                variant={auditOutcomeVariant(entry.outcome)}
                className="text-xs"
              >
                {entry.outcome}
              </Badge>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">
              {entry.detail || "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
