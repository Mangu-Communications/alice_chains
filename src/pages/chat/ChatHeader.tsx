import { useNavigate } from "react-router";
import {
  MoreVertical,
  Search,
  Images,
  Menu,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { VoiceCallPanel } from "@/pages/chat/VoiceCallPanel";
import { t } from "@/i18n";
import {
  avatarInitial,
  otherDirectMemberId,
} from "@/lib/chat-display";
import type { SocketManager } from "@/hooks/useSocket";

export interface ChatHeaderConversation {
  id: number;
  type: "direct" | "group";
  name: string | null;
  displayName: string;
  displayAvatar: string | null | undefined;
  notifyLevel?: string;
  createdBy: number;
  aliceUserId?: number | null;
  participants: readonly { userId: number }[];
}

export interface ChatHeaderProps {
  conversation: ChatHeaderConversation;
  conversationId: number;
  conversations: readonly { id: number; displayName: string }[];
  selfId: number | undefined;
  isMobile: boolean;
  isUserOnline: (userId: number) => boolean;
  socket: SocketManager;
  searchOpen: boolean;
  isOtherMemberBlocked: boolean;
  otherMemberId: number | null;
  blockPending: boolean;
  unblockPending: boolean;
  setNotifyPending: boolean;
  onOpenSidebar: () => void;
  onToggleSearch: () => void;
  onOpenMedia: () => void;
  onOpenGroupSettings: () => void;
  onBlock: (userId: number) => void;
  onUnblock: (userId: number) => void;
  onSetNotifyLevel: (level: "all" | "mentions" | "off") => void;
}

export function ChatHeader({
  conversation,
  conversationId,
  conversations,
  selfId,
  isMobile,
  isUserOnline,
  socket,
  searchOpen,
  isOtherMemberBlocked,
  otherMemberId,
  blockPending,
  unblockPending,
  setNotifyPending,
  onOpenSidebar,
  onToggleSearch,
  onOpenMedia,
  onOpenGroupSettings,
  onBlock,
  onUnblock,
  onSetNotifyLevel,
}: ChatHeaderProps) {
  const navigate = useNavigate();
  const isGroup = conversation.type === "group";

  return (
    <header className="flex items-center gap-4 px-4 py-3 border-b border-border bg-card/30 backdrop-blur-sm">
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("a11y.openSidebar")}
          onClick={onOpenSidebar}
        >
          <Menu className="w-5 h-5" />
        </Button>
      )}
      <div className="relative">
        <Avatar className="w-10 h-10">
          <AvatarImage src={conversation.displayAvatar || undefined} />
          <AvatarFallback className="bg-primary/20 text-primary">
            {avatarInitial(conversation.displayName, "")}
          </AvatarFallback>
        </Avatar>
        {conversation.type === "direct" &&
          conversation.participants.find(
            (p) => p.userId !== selfId && isUserOnline(p.userId)
          ) && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-background rounded-full" />
          )}
      </div>
      <div className="flex-1 min-w-0">
        <h2 className="font-semibold text-sm truncate">
          {conversation.displayName}
        </h2>
        <p className="text-xs text-muted-foreground">
          {conversation.type === "direct"
            ? conversation.participants.find(
                (p) => p.userId !== selfId && isUserOnline(p.userId)
              )
              ? t("status.online")
              : t("status.offline")
            : t("count.members", conversation.participants.length)}
        </p>
      </div>
      <div className="flex items-center gap-1">
        {/*
          P-CALL-2/3: voice and video buttons on the real call flow.
          Search is live as of P-SEARCH-1. TURN credentials are P-CALL-4.
        */}
        <VoiceCallPanel
          selfId={selfId ?? null}
          conversationId={conversationId}
          peerUserId={otherDirectMemberId(
            conversation.type,
            conversation.participants,
            selfId,
          )}
          peerName={conversation.displayName}
          isDirect={conversation.type === "direct"}
          conversations={conversations}
          socket={socket}
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("a11y.searchMessages")}
          aria-expanded={searchOpen}
          onClick={onToggleSearch}
        >
          <Search className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("a11y.openMedia")}
          onClick={onOpenMedia}
        >
          <Images className="w-4 h-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("a11y.conversationMenu")}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {/*
              P-UX-1. Mute is a real preference now: all, mentions, or
              off for this conversation only.
            */}
            <DropdownMenuItem
              disabled={setNotifyPending}
              onClick={() => onSetNotifyLevel("all")}
            >
              {conversation.notifyLevel === "all" ? "\u2713 " : ""}All messages
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={setNotifyPending}
              onClick={() => onSetNotifyLevel("mentions")}
            >
              {conversation.notifyLevel === "mentions" ? "\u2713 " : ""}Mentions only
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={setNotifyPending}
              onClick={() => onSetNotifyLevel("off")}
            >
              {conversation.notifyLevel === "off" ? "\u2713 " : ""}Notifications off
            </DropdownMenuItem>
            {isGroup && (
              <DropdownMenuItem
                onClick={onOpenGroupSettings}
                className="gap-2"
              >
                <Users className="w-4 h-4" />
                Group settings
              </DropdownMenuItem>
            )}
            {otherMemberId !== null &&
              (isOtherMemberBlocked ? (
                <DropdownMenuItem
                  onClick={() => onUnblock(otherMemberId)}
                  disabled={unblockPending}
                >
                  {unblockPending ? "Unblocking\u2026" : "Unblock"}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => onBlock(otherMemberId)}
                  disabled={blockPending}
                >
                  {blockPending ? "Blocking\u2026" : "Block user"}
                </DropdownMenuItem>
              ))}
            <DropdownMenuItem
              onClick={() => navigate("/contacts")}
              className="gap-2"
            >
              <Users className="w-4 h-4" />
              Manage contacts
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
