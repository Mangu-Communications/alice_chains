import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { t, formatMessageTimestamp } from "@/i18n";
import { MIN_SEARCH_QUERY_LENGTH } from "@contracts/constants";

export interface SearchResult {
  id: number;
  content: string;
  senderName: string | null;
  createdAt: string | Date;
  conversationId: number;
  conversationType?: string;
  conversationName?: string | null;
}

export interface SearchOverlayProps {
  messageQuery: string;
  searchEverywhere: boolean;
  results: SearchResult[] | undefined;
  isPending: boolean;
  isError: boolean;
  errorMessage: string | undefined;
  isSearchable: boolean;
  onQueryChange: (query: string) => void;
  onScopeChange: (everywhere: boolean) => void;
  onClose: () => void;
  onJumpToMessage: (messageId: number, conversationId?: number) => void;
}

export function SearchOverlay({
  messageQuery,
  searchEverywhere,
  results,
  isPending,
  isError,
  errorMessage,
  isSearchable,
  onQueryChange,
  onScopeChange,
  onClose,
  onJumpToMessage,
}: SearchOverlayProps) {
  return (
    <div className="border-b border-border bg-card/30 px-4 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={messageQuery}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
            }}
            placeholder={
              searchEverywhere
                ? t("search.placeholderGlobal")
                : t("search.placeholderConversation")
            }
            aria-label={t("a11y.searchMessages")}
            className="pl-9 bg-secondary/50 border-0"
            autoFocus
          />
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("a11y.closeSearch")}
          onClick={onClose}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2 text-xs">
        {/*
          P-SEARCH-2. The same query, two scopes. `aria-pressed`
          rather than two links, because this toggles the scope of
          what is already on screen.
        */}
        {[false, true].map((everywhere) => (
          <button
            key={String(everywhere)}
            onClick={() => onScopeChange(everywhere)}
            aria-pressed={searchEverywhere === everywhere}
            className={`px-2 py-1 rounded-md transition-colors ${
              searchEverywhere === everywhere
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:bg-secondary/60"
            }`}
          >
            {everywhere
              ? t("search.scopeEverywhere")
              : t("search.scopeThisConversation")}
          </button>
        ))}
        {isSearchable && results !== undefined && (
          <span className="ml-auto text-muted-foreground" role="status">
            {t("search.resultCount", results.length)}
          </span>
        )}
      </div>

      <ScrollArea className="max-h-64">
        {!isSearchable ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {t("search.prompt", MIN_SEARCH_QUERY_LENGTH)}
          </p>
        ) : isPending ? (
          <div className="py-4 text-center">
            <Spinner className="w-5 h-5 mx-auto" />
          </div>
        ) : isError ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {errorMessage}
          </p>
        ) : results?.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {t("search.noResults")}
          </p>
        ) : (
          <ul className="space-y-1">
            {results?.map((result) => (
              <li key={result.id}>
                <button
                  onClick={() => {
                    // P-UX-4. Previously this opened the
                    // conversation and left the member to find the
                    // message they had just searched for.
                    onJumpToMessage(result.id, result.conversationId);
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-secondary/60 transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium truncate">
                      {result.senderName || "Unknown"}
                      {searchEverywhere && (
                        <span className="text-muted-foreground font-normal">
                          {" \u00b7 "}
                          {result.conversationType === "group"
                            ? result.conversationName || "Group"
                            : "Direct"}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0">
                      {formatMessageTimestamp(result.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {result.content}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </ScrollArea>
    </div>
  );
}
