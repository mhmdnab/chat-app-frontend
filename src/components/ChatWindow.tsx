import { Component, For, Show, createEffect, createSignal, onCleanup } from "solid-js";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import type { ChatMessage } from "../App";
import sendIcon from "../icons/send.svg";

type Props = {
  currentUser: string;
  title: string;
  messages: ChatMessage[];
  typingUsers: string[];
  onSend: (content: string) => void;
  onTyping: (isTyping: boolean) => void;
  participants: string[];
};

const ChatWindow: Component<Props> = (props) => {
  let listRef: HTMLDivElement | undefined;
  const [input, setInput] = createSignal("");
  let typingTimeout: number | undefined;

  createEffect(() => {
    if (listRef) {
      listRef.scrollTop = listRef.scrollHeight;
    }
  });

  onCleanup(() => {
    if (typingTimeout) window.clearTimeout(typingTimeout);
  });

  const handleSend = () => {
    if (!input().trim()) return;
    props.onSend(input().trim());
    setInput("");
    props.onTyping(false);
  };

  const handleTyping = () => {
    props.onTyping(true);
    if (typingTimeout) window.clearTimeout(typingTimeout);
    typingTimeout = window.setTimeout(() => props.onTyping(false), 900);
  };

  return (
    <div class="glass rounded-2xl h-full min-h-[70vh] flex flex-col border border-white/5">
      <header class="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div>
          <p class="text-xs text-gray-500">Now chatting</p>
          <h3 class="text-lg font-semibold">{props.title}</h3>
        </div>
        <div class="flex -space-x-2">
          <For each={props.participants.slice(0, 4)}>
            {(p) => (
              <span class="w-8 h-8 rounded-full bg-accent-dark grid place-items-center text-sm font-semibold border border-accent-soft">
                {p.charAt(0).toUpperCase()}
              </span>
            )}
          </For>
        </div>
      </header>

      <div
        class="flex-1 overflow-y-auto px-5 py-4 space-y-3 scrollbar"
        ref={listRef}
      >
        <For each={props.messages}>
          {(msg) => (
            <MessageBubble
              message={msg}
              own={msg.sender === props.currentUser}
            />
          )}
        </For>
        <Show when={props.typingUsers.length}>
          <TypingIndicator users={props.typingUsers} />
        </Show>
      </div>

      <div class="px-5 py-4 border-t border-white/5">
        <div class="flex items-center gap-3 bg-background/70 rounded-2xl px-4 py-3 border border-white/5 focus-within:border-accent-soft transition">
          <input
            class="flex-1 bg-transparent outline-none text-sm"
            placeholder="Type a message"
            value={input()}
            onInput={(e) => setInput(e.currentTarget.value)}
            onKeyUp={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            onKeyDown={handleTyping}
          />
          <button
            onClick={handleSend}
            class="p-2 rounded-xl bg-accent hover:bg-accent-soft transition shadow-xl"
          >
            <img src={sendIcon} class="w-5 h-5" alt="Send" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
