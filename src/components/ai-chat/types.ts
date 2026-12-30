import type { LucideIcon } from "lucide-react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  tag?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  pinned?: boolean;
  messages: ChatMessage[];
}

export type HistoryBucket = "today" | "yesterday" | "week" | "older";

export interface StarterCard {
  id: string;
  tag: string;
  title: string;
  desc: string;
  prompt: string;
  icon: LucideIcon;
  accent: string;
}

export interface CopySchema {
  chatsHeading: string;
  searchPlaceholder: string;
  pinnedHeading: string;
  emptyHistory: string;
  noSearchResults: string;
  buckets: Record<HistoryBucket, string>;
  usageTitle: string;
  usageSubtitle: (count: number) => string;
  newChatTitle: string;
  welcomeTitle: (name: string) => string;
  welcomeDesc: string;
  placeholder: string;
  allBranches: string;
  contextLabel: string;
  chipStudents: string;
  chipFinance: string;
  chipLeads: string;
  chipAttendance: string;
  hintSend: string;
  hintNewline: string;
  copied: string;
  chatCopied: string;
  copyError: string;
  copyBtn: string;
  shareBtn: string;
  retry: string;
  errorFallback: string;
  thinking: string;
  deleteChat: string;
  pinChat: string;
  unpinChat: string;
  clearHistory: string;
  hideSidebar: string;
  showSidebar: string;
  savedCount: (n: number) => string;
  tableLabel: string;
  rowsLabel: (n: number) => string;
  starterCards: StarterCard[];
}
