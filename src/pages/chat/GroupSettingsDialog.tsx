/**
 * S-0 slice 5 — group settings dialog, presentational only.
 *
 * Chat.tsx still owns the name draft, the conversation mutations, and
 * when the dialog opens. This component renders the same dialog the page
 * used to render inline.
 */
import { useRef } from "react";
import { LogOut, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/i18n";
import { avatarInitial } from "@/lib/chat-display";
import {
  aliceSettingsAction,
  memberCountLabel,
  renameSaveDisabled,
  showLeaveTransferHint,
} from "./group-settings-display";
import { ALICE_AI_BADGE, isAliceParticipant } from "./alice-display";

export type GroupSettingsMember = {
  userId: number;
  userName: string | null;
  userAvatar: string | null;
};

export type GroupSettingsContact = {
  contactUserId: number;
  contactName: string | null;
};

export type GroupSettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: number | null;
  groupName: string | null;
  nameDraft: string;
  onNameDraftChange: (value: string) => void;
  isOwner: boolean;
  ownerId: number | null;
  selfId: number | undefined;
  members: GroupSettingsMember[];
  contactsNotInGroup: GroupSettingsContact[];
  renamePending: boolean;
  addPending: boolean;
  removePending: boolean;
  transferPending: boolean;
  leavePending: boolean;
  onRename: (name: string) => void;
  onAdd: (userId: number) => void;
  onRemove: (userId: number) => void;
  onTransfer: (userId: number) => void;
  onLeave: () => void;
  canManageAlice: boolean;
  aliceUserId: number | null;
  aliceDeclined: boolean;
  aliceActionPending: boolean;
  onRemoveAlice: () => void;
  onReinviteAlice: () => void;
};

export function GroupSettingsDialog({
  open,
  onOpenChange,
  conversationId,
  groupName,
  nameDraft,
  onNameDraftChange,
  isOwner,
  ownerId,
  selfId,
  members,
  contactsNotInGroup,
  renamePending,
  addPending,
  removePending,
  transferPending,
  leavePending,
  onRename,
  onAdd,
  onRemove,
  onTransfer,
  onLeave,
  canManageAlice,
  aliceUserId,
  aliceDeclined,
  aliceActionPending,
  onRemoveAlice,
  onReinviteAlice,
}: GroupSettingsDialogProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const aliceAction = aliceSettingsAction({
    canManage: canManageAlice,
    aliceInGroup: aliceUserId != null && members.some((member) => member.userId === aliceUserId),
    aliceDeclined,
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md"
        onOpenAutoFocus={(event) => {
          // Opening from a menu item unmounts the trigger, so focus would land on body.
          event.preventDefault();
          nameInputRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("group.settings")}</DialogTitle>
          <DialogDescription>
            {t("group.settingsDescription")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="group-name" className="text-sm font-medium">
              {t("group.nameLabel")}
            </label>
            <div className="flex gap-2">
              <Input
                id="group-name"
                ref={nameInputRef}
                value={nameDraft}
                onChange={(e) => onNameDraftChange(e.target.value)}
                maxLength={100}
                disabled={!isOwner}
                placeholder={t("group.namePlaceholder")}
              />
              <Button
                onClick={() => conversationId && onRename(nameDraft.trim())}
                disabled={renameSaveDisabled(isOwner, renamePending, nameDraft, groupName)}
              >
                {renamePending ? t("group.saving") : t("group.save")}
              </Button>
            </div>
            {!isOwner && (
              <p className="text-xs text-muted-foreground">
                {t("group.onlyOwnerCanChange")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">{memberCountLabel(members.length)}</p>
            <ScrollArea className="max-h-48">
              <ul className="space-y-1">
                {members.map((p) => {
                  const aliceMember = isAliceParticipant(p.userId, aliceUserId);
                  return (
                  <li
                    key={p.userId}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-secondary/50"
                  >
                    {aliceMember ? (
                      <span
                        className="w-7 h-7 flex-shrink-0 rounded-full bg-primary/15 text-primary flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <Avatar className="w-7 h-7">
                        <AvatarImage src={p.userAvatar || undefined} />
                        <AvatarFallback className="text-[10px] bg-primary/20">
                          {avatarInitial(p.userName)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <span className="flex-1 text-sm truncate">
                      {p.userName || t("group.unknown")}
                      {aliceMember && (
                        <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                          {ALICE_AI_BADGE}
                        </span>
                      )}
                      {p.userId === ownerId && (
                        <span className="ml-1.5 text-[10px] text-muted-foreground">
                          {t("group.owner")}
                        </span>
                      )}
                    </span>
                    {isOwner && p.userId !== selfId && p.userId !== aliceUserId && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => conversationId && onTransfer(p.userId)}
                          disabled={transferPending}
                        >
                          {t("group.makeOwner")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          aria-label={t("a11y.removeMember", p.userName || "member")}
                          onClick={() => conversationId && onRemove(p.userId)}
                          disabled={removePending}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </li>
                  );
                })}
              </ul>
            </ScrollArea>
          </div>

          {isOwner && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{t("group.addContact")}</p>
              {contactsNotInGroup.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {t("group.allContactsHere")}
                </p>
              ) : (
                <ScrollArea className="max-h-40">
                  <ul className="space-y-1">
                    {contactsNotInGroup.map((c) => (
                      <li
                        key={c.contactUserId}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-secondary/50"
                      >
                        <span className="flex-1 text-sm truncate">
                          {c.contactName || t("group.unknown")}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => conversationId && onAdd(c.contactUserId)}
                          disabled={addPending}
                        >
                          {t("group.add")}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              )}
            </div>
          )}

          {aliceAction !== "none" && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-sm font-medium">{t("group.alice")}</p>
              {aliceAction === "remove" ? (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => conversationId && onRemoveAlice()}
                  disabled={aliceActionPending}
                >
                  {aliceActionPending ? t("group.removingAlice") : t("group.removeAlice")}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => conversationId && onReinviteAlice()}
                  disabled={aliceActionPending}
                >
                  {aliceActionPending ? t("group.reinvitingAlice") : t("group.reinviteAlice")}
                </Button>
              )}
              <p className="text-xs text-muted-foreground">
                {t("group.aliceRemoveHint")}
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-border">
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-destructive"
              onClick={() => conversationId && onLeave()}
              disabled={leavePending}
            >
              <LogOut className="w-4 h-4" />
              {leavePending ? t("group.leaving") : t("group.leaveGroup")}
            </Button>
            {showLeaveTransferHint(isOwner, members.length) && (
              <p className="text-xs text-muted-foreground px-3">
                {t("group.transferFirst")}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
