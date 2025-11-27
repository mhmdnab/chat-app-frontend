import { Component, Show } from "solid-js";

type Props = {
  users: string[];
};

const TypingIndicator: Component<Props> = (props) => {
  return (
    <div class="flex items-center gap-2 text-sm text-gray-400">
      <Show when={props.users.length === 1} fallback={<span>{props.users.join(", ")} are typing...</span>}>
        <span>{props.users[0]} is typing...</span>
      </Show>
      <div class="flex gap-1">
        <span class="w-2 h-2 rounded-full bg-accent animate-bounce"></span>
        <span class="w-2 h-2 rounded-full bg-accent/70 animate-bounce delay-150"></span>
        <span class="w-2 h-2 rounded-full bg-accent/50 animate-bounce delay-300"></span>
      </div>
    </div>
  );
};

export default TypingIndicator;
