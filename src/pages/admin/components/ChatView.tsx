import { useState } from 'react';
import { Plus, Send, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, FormField, PersonAvatar } from '@/pages/admin/components/ui';

type ChatViewProps = {
  conversations: any[];
  onSendMessage: (conversationId: string, text: string) => Promise<void>;
  onCreateConversation: (title: string) => Promise<string>;
  canCreate: boolean;
  search: string;
};

export function ChatView({
  conversations,
  onSendMessage,
  onCreateConversation,
  canCreate,
  search,
}: ChatViewProps) {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const visibleConversations = conversations.filter((conversation) =>
    `${conversation.title} ${conversation.subtitle}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected =
    conversations.find((conversation) => conversation.id === selectedId) ?? visibleConversations[0];

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected) return;
    try {
      await onSendMessage(selected.id, text);
      setDraft('');
    } catch (caught) {
      // Error handled by caller
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Team chat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Keep decisions close to the people doing the work.
        </p>
      </div>
      <section className="grid min-h-[620px] overflow-hidden border border-border bg-card lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <div>
              <h2 className="font-medium">Conversations</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {conversations.length} saved threads
              </p>
            </div>
            <button
              type="button"
              onClick={() => {}}
              className="h-8 w-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted"
              disabled={!canCreate}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto p-2 lg:block lg:space-y-1 lg:overflow-visible">
            {visibleConversations.map((conversation) => (
              <Button
                key={conversation.id}
                type="button"
                variant="ghost"
                onClick={() => setSelectedId(conversation.id)}
                aria-pressed={selected?.id === conversation.id}
                className={`h-auto min-w-[210px] justify-start gap-3 whitespace-normal px-3 py-3 text-left lg:w-full ${selected?.id === conversation.id ? 'bg-muted' : 'hover:bg-muted/60'}`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center text-xs font-semibold ${conversation.tone}`}
                >
                  {conversation.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">{conversation.title}</span>
                  <span className="mt-1 block truncate text-[10px] font-normal text-muted-foreground">
                    {conversation.subtitle}
                  </span>
                </span>
                {conversation.unread ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                    {conversation.unread}
                  </span>
                ) : null}
              </Button>
            ))}
            {!visibleConversations.length && (
              <p className="px-3 py-6 text-xs text-muted-foreground">No conversations found.</p>
            )}
          </div>
        </aside>
        {selected ? (
          <div className="flex min-h-[440px] min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center text-[10px] font-semibold ${selected.tone}`}
                >
                  {selected.initials}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold">{selected.title}</h2>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {selected.subtitle}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-6">
              {selected.messages.map((message: any) => (
                <div
                  key={message.id}
                  className={`flex max-w-[90%] gap-2.5 sm:max-w-[80%] ${message.mine ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <PersonAvatar
                    name={message.author}
                    initials={message.initials}
                    size="sm"
                    tone={message.mine ? 'bg-primary text-primary-foreground' : undefined}
                  />
                  <div className={`min-w-0 ${message.mine ? 'text-right' : ''}`}>
                    <div className="mb-1 flex items-baseline gap-2 text-[10px] ${message.mine ? 'justify-end' : ''}">
                      <span className="font-medium">{message.author}</span>
                      <span className="text-muted-foreground">{message.time}</span>
                    </div>
                    <p
                      className={`break-words border px-3 py-2.5 text-left text-xs leading-relaxed ${message.mine ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                    >
                      {message.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2 border-t border-border bg-card p-3 sm:p-4"
            >
              <Input
                aria-label="Write a message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message…"
                className="h-10 flex-1"
              />
              <Button type="submit" size="icon" className="h-10 w-10 shrink-0" disabled={!draft.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        ) : (
          <div className="grid min-h-[360px] place-items-center text-sm text-muted-foreground">
            Choose a conversation to view messages.
          </div>
        )}
      </section>
    </div>
  );
}
