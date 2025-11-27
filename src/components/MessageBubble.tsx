import { Component } from "solid-js";
import type { ChatMessage } from "../App";

type Props = {
  message: ChatMessage;
  own: boolean;
};

const MessageBubble: Component<Props> = (props) => {
  const time = new Date(props.message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div class={`flex ${props.own ? "justify-end" : "justify-start"}`}>
      <div
        class={`max-w-[80%] rounded-2xl px-4 py-3 shadow-xl transition transform hover:scale-[1.01] ${
          props.own ? "bubble-outgoing rounded-br-sm" : "bubble-incoming rounded-bl-sm"
        }`}
      >
        <p class="text-xs text-gray-200 mb-1 font-semibold">{props.message.sender}</p>
        <p class="text-sm leading-relaxed">{props.message.content}</p>
        <p class="text-[11px] text-gray-400 mt-2 text-right">{time}</p>
      </div>
    </div>
  );
};

export default MessageBubble;
