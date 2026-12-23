/**
 * The English message catalogue (BUILD_PLAN S-20).
 *
 * Every user-visible string that this app *announces* — accessible names, live
 * announcements, status text — lives here rather than inline, so a translator
 * has one file to work from and a reviewer can see the whole vocabulary at
 * once.
 *
 * Values may be a string or a function of parameters. A function is used
 * wherever a translation needs to reorder or pluralise, because
 * `"You have " + n + " messages"` cannot be translated into a language that
 * puts the number elsewhere or inflects the noun.
 */
export const en = {
  // ── Accessible names for icon-only controls ───────────────────────────
  "a11y.closeSidebar": "Close the conversation list",
  "a11y.openSidebar": "Open the conversation list",
  "a11y.skipToConversation": "Skip to conversation",
  "a11y.accountMenu": "Account menu",
  "a11y.conversationMenu": "Conversation options",
  "a11y.startCall": "Start a voice call",
  "a11y.acceptCall": "Accept voice call",
  "a11y.declineCall": "Decline voice call",
  "a11y.endCall": "End voice call",
  "a11y.muteCall": "Mute microphone",
  "a11y.unmuteCall": "Unmute microphone",
  "a11y.startVideoCall": "Start a video call",
  "a11y.cameraOff": "Turn camera off",
  "a11y.cameraOn": "Turn camera on",
  "a11y.searchConversation": "Search this conversation",
  "a11y.sendMessage": "Send message",
  "a11y.attachFile": "Attach a file",
  "a11y.uploading": "Uploading",
  "a11y.messageActions": "Message actions",
  "a11y.addReaction": "Add a reaction",
  "a11y.aliceThumbUp": "Mark this Alice reply as helpful",
  "a11y.aliceThumbDown": "Mark this Alice reply as not helpful",
  "a11y.replyToMessage": "Reply to this message",
  "a11y.cancelReply": "Cancel reply",
  "a11y.editMessage": "Edit message",
  "a11y.back": "Go back",
  "a11y.acceptRequest": (name: string) => `Accept the contact request from ${name}`,
  "a11y.declineRequest": (name: string) => `Decline the contact request from ${name}`,
  "a11y.messageContact": (name: string) => `Send a message to ${name}`,
  "a11y.removeContact": (name: string) => `Remove ${name} from your contacts`,
  "a11y.removeMember": (name: string) => `Remove ${name} from the group`,
  "a11y.reactWith": (emoji: string) => `React with ${emoji}`,
  "a11y.searchUsers": "Search for a user by name or email address",
  "a11y.searchMessages": "Search messages",
  "a11y.closeSearch": "Close search",
  "call.outgoing": (name: string) => `Calling ${name}`,
  "call.incoming": (name: string) => `${name} is calling`,
  "call.connected": "Voice call connected",
  "call.connectedVideo": "Video call connected",
  "call.incomingVideo": (name: string) => `${name} is video calling`,
  "call.outgoingVideo": (name: string) => `Video calling ${name}`,
  "call.localVideo": "Your camera",
  "call.remoteVideo": "Their camera",
  "call.ended": "Call ended",
  "call.offline": "They are not online",
  "call.busy": "They are on another call",
  "call.declined": "Call declined",
  "call.failed": "Call failed",
  "call.quality.connecting": "Connecting",
  "call.quality.good": "Connection good",
  "call.quality.poor": "Connection poor",
  "call.quality.failed": "Connection failed",
  "search.placeholderConversation": "Search this conversation…",
  "search.placeholderGlobal": "Search all conversations…",
  "search.scopeThisConversation": "This conversation",
  "search.scopeEverywhere": "Everywhere",
  "search.noResults": "No messages found",
  "search.prompt": (n: number) => `Type at least ${n} characters to search`,
  "search.resultCount": (n: number) =>
    n === 1 ? "1 message found" : `${n} messages found`,

  // ── Live announcements ────────────────────────────────────────────────
  // Read aloud by a screen reader as they change, so they are written as
  // complete sentences rather than fragments.
  "live.newMessageFrom": (name: string) => `New message from ${name}`,
  "live.newMessageBody": (name: string, excerpt: string) =>
    `New message from ${name}. ${excerpt}`,
  "live.newAttachmentFrom": (name: string) =>
    `New message from ${name}. Sent an attachment.`,
  "live.newMessageIn": (conversation: string, name: string) =>
    `New message in ${conversation} from ${name}`,
  "live.messageSent": "Message sent",
  "live.conversationOpened": (name: string) => `Opened the conversation with ${name}`,
  "live.someoneIsTyping": (name: string) => `${name} is typing`,
  "live.connectionLost": "Connection lost. Reconnecting.",
  "live.connectionRestored": "Connection restored.",

  // ── Counts, which pluralise ───────────────────────────────────────────
  "count.unreadMessages": (n: number) =>
    n === 1 ? "1 unread message" : `${n} unread messages`,
  "count.reactions": (emoji: string, n: number, mine: boolean) =>
    `${emoji}, ${n === 1 ? "1 reaction" : `${n} reactions`}${mine ? ", including yours" : ""}`,
  "count.onlineNow": (n: number) => (n === 1 ? "1 person online" : `${n} people online`),
  "count.members": (n: number) => (n === 1 ? "1 member" : `${n} members`),

  // ── Status ────────────────────────────────────────────────────────────
  "status.online": "Online",
  "status.offline": "Offline",
  "status.messageDeleted": "Message deleted",
  "status.edited": "edited",
  "status.noMessagesYet": "No messages yet",

  // ── Empty states ──────────────────────────────────────────────────────
  // Each says what to do next. "No conversations yet" alone tells a new
  // member that something is missing without telling them how to fix it.
  "empty.noConversations": "No conversations yet",
  "empty.noConversationsHint": "Add a contact, then start a conversation with them.",
  "empty.noConversationMatches": (query: string) => `Nothing matches "${query}"`,
  "empty.noConversationMatchesHint": "Try a different name.",
  "empty.pickAConversation": "Choose a conversation",
  "empty.pickAConversationHint": "Or start a new one from your contacts.",
  "action.addContact": "Add a contact",
  "action.clearSearch": "Clear search",

  // ── The composer (P-UX-3) ─────────────────────────────────────────────
  // The two announcements are deliberately fixed strings rather than the
  // live number: a live region carrying "1 973 characters left" re-announces
  // on every keystroke, which is worse than not announcing at all.
  "a11y.insertEmoji": "Insert an emoji",
  "composer.nearLimit": "Approaching the message length limit.",
  "composer.overLimit": "This message is too long to send. Shorten it.",
  "composer.remaining": (n: number) =>
    n === 1 ? "1 character left" : `${n} characters left`,
  "composer.over": (n: number) =>
    n === 1 ? "1 character over the limit" : `${n} characters over the limit`,
  "composer.tooLong": (max: number) =>
    `Messages can be at most ${max} characters.`,

  // ── The media drawer (P-UX-4) ─────────────────────────────────────────
  "a11y.openMedia": "Files and photos in this conversation",
  "a11y.showInConversation": (name: string) => `Show ${name} in the conversation`,
  "a11y.downloadFile": (name: string) => `Download ${name}`,
  "media.title": "Files and photos",
  "media.subtitle": "Everything shared in this conversation.",
  "media.count": (n: number) =>
    n === 1 ? "1 item shared here" : `${n} items shared here`,
  "media.images": (n: number) => (n === 1 ? "1 photo" : `${n} photos`),
  "media.files": (n: number) => (n === 1 ? "1 file" : `${n} files`),
  "media.empty": "Nothing shared yet",
  "media.emptyHint": "Photos and files sent in this conversation collect here.",
  "media.messageNotLoaded":
    "That message is further back than the part of the conversation loaded here.",
  "thread.loadOlder": "Load older messages",
  "thread.loadingOlder": "Loading older messages",
  "thread.saving": "Saving…",
  "thread.save": "Save",
  "thread.cancel": "Cancel",
  "thread.editHint": "Enter to save · Esc to cancel",
  "thread.edit": "Edit",
  "thread.deleting": "Deleting…",
  "thread.delete": "Delete",
  "thread.admitAlice": "Admit Alice",
  "thread.declineAlice": "Decline",
  "thread.replyYou": "You",

  // ── Toast messages ────────────────────────────────────────────────────
  "toast.blocked": "Blocked. They can no longer message you.",
  "toast.unblocked": "Unblocked.",
  "toast.fileTypeError": (type: string) => `${type} cannot be attached.`,
  "toast.fileSizeError": (max: string) => `Files must be ${max} or smaller.`,
  "toast.uploadRetry": "The upload failed. Please try again.",
  "toast.uploadFailed": "The upload failed.",
  "toast.groupRenamed": "Group renamed",
  "toast.memberAdded": "Member added",
  "toast.memberRemoved": "Member removed",
  "toast.ownershipTransferred": "Ownership transferred",
  "toast.leftGroup": "You left the group",
  "toast.aliceRemoved": "Alice removed",
  "toast.aliceCanReturn": "Alice can be admitted again",
  "toast.emptyMessage": "A message cannot be empty. Delete it instead.",
  "toast.rateLimited": (seconds: number) =>
    `You are sending too fast. Try again in ${seconds}s.`,
  "toast.sendFailed": (excerpt: string) =>
    `Could not send "${excerpt}". Please try again.`,
  "toast.contactRequestSent": "Contact request sent",
  "toast.contactAccepted": "Contact request accepted",
  "toast.contactRemoved": "Contact removed",
  "toast.conversationCreated": "Conversation created",

  // ── Menu and action labels ────────────────────────────────────────────
  "menu.allMessages": "All messages",
  "menu.mentionsOnly": "Mentions only",
  "menu.notificationsOff": "Notifications off",
  "menu.groupSettings": "Group settings",
  "menu.unblocking": "Unblocking…",
  "menu.unblock": "Unblock",
  "menu.blocking": "Blocking…",
  "menu.blockUser": "Block user",
  "menu.manageContacts": "Manage contacts",
  "menu.settings": "Settings",
  "menu.addContact": "Add Contact",
  "menu.signOut": "Sign Out",

  // ── Search results ────────────────────────────────────────────────────
  "search.unknownSender": "Unknown",
  "search.typeGroup": "Group",
  "search.typeDirect": "Direct",

  // ── Contacts page ─────────────────────────────────────────────────────
  "contacts.title": "Contacts",
  "contacts.addContact": "Add Contact",
  "contacts.addContactTitle": "Add a Contact",
  "contacts.searchByNameOrEmail": "Search by name or email...",
  "contacts.searchContacts": "Search contacts...",
  "contacts.alreadyContact": "Already a contact",
  "contacts.notInContacts": "Not in your contacts",
  "contacts.searching": "Searching…",
  "contacts.noUsersFound": "No users found",
  "contacts.myContacts": "My Contacts",
  "contacts.pending": "Pending",
  "contacts.startChat": "Start chat",
  "contacts.removeContact": "Remove contact",
  "contacts.noContacts": "No contacts yet",
  "contacts.noContactsHint": "Add contacts to start messaging",
  "contacts.pendingRequest": "wants to add you as a contact",
  "contacts.accept": "Accept",
  "contacts.noPending": "No pending requests",
  "contacts.noPendingHint": "When someone adds you, requests will appear here",
  "a11y.alreadyContact": (name: string) => `${name} is already a contact`,
  "a11y.sendContactRequest": (name: string) =>
    `Send a contact request to ${name}`,

  // ── Sidebar ───────────────────────────────────────────────────────────
  "sidebar.searchConversations": "Search conversations...",
  "sidebar.contacts": "Contacts",
  "sidebar.notificationsBlocked": "Notifications blocked",
  "sidebar.notificationsWorking": "Working…",
  "sidebar.turnOffNotifications": "Turn off notifications",
  "sidebar.turnOnNotifications": "Turn on notifications",

  // ── Group settings dialog ─────────────────────────────────────────────
  "group.settings": "Group settings",
  "group.settingsDescription":
    "Change the name, members, or leave. Escape closes this dialog.",
  "group.nameLabel": "Name",
  "group.namePlaceholder": "Group name",
  "group.saving": "Saving…",
  "group.save": "Save",
  "group.onlyOwnerCanChange": "Only the group owner can change these.",
  "group.unknown": "Unknown",
  "group.owner": "owner",
  "group.makeOwner": "Make owner",
  "group.addContact": "Add a contact",
  "group.allContactsHere": "Everyone in your contacts is already here.",
  "group.add": "Add",
  "group.alice": "Alice",
  "group.removingAlice": "Removing Alice…",
  "group.removeAlice": "Remove Alice",
  "group.reinvitingAlice": "Re-inviting Alice…",
  "group.reinviteAlice": "Re-invite Alice",
  "group.aliceRemoveHint":
    "Removing Alice keeps this conversation AI-free until an admin re-invites her.",
  "group.leaving": "Leaving…",
  "group.leaveGroup": "Leave group",
  "group.transferFirst":
    "Transfer ownership to someone else before you can leave.",

  // ── Empty state (no active conversation) ──────────────────────────────
  "empty.welcome": "Welcome to Alice Chains",
  "empty.selectConversation":
    "Select a conversation from the sidebar or add contacts to start messaging.",
  "action.goToContacts": "Go to Contacts",
} as const;

export type MessageKey = keyof typeof en;
export type Catalogue = typeof en;
