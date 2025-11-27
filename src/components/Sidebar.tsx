import { Component, For, Show, createSignal } from "solid-js";
import roomIcon from "../icons/room.svg";
import chatIcon from "../icons/chat.svg";
import userIcon from "../icons/user.svg";
import type { Room } from "../App";

type Props = {
  rooms: Room[];
  onSelectRoom: (id: string) => void;
  onCreateRoom: (name: string) => void;
  selectedRoom: string | null;
  selectedDM: string | null;
  onSelectDM: (username: string) => void;
  onlineUsers: string[];
  roomUsers: Record<string, string[]>;
  directList: string[];
  currentUser: string;
};

const Sidebar: Component<Props> = (props) => {
  const [roomName, setRoomName] = createSignal("");
  const [dmName, setDmName] = createSignal("");

  const handleCreateRoom = () => {
    if (!roomName().trim()) return;
    props.onCreateRoom(roomName().trim());
    setRoomName("");
  };

  const handleStartDM = () => {
    if (!dmName().trim() || dmName().trim() === props.currentUser) return;
    props.onSelectDM(dmName().trim());
    setDmName("");
  };

  return (
    <aside class="glass rounded-2xl p-4 border border-white/5 h-full">
      <div class="flex items-center gap-2 mb-4">
        <img src={chatIcon} class="w-6 h-6" alt="Chat" />
        <div>
          <p class="text-xs text-gray-400">Realtime rooms</p>
          <h3 class="text-lg font-semibold">Rooms</h3>
        </div>
      </div>

      <div class="flex gap-2 mb-3">
        <input
          class="flex-1 bg-background/70 rounded-xl px-3 py-2 text-sm border border-white/5 focus:border-accent-soft outline-none"
          placeholder="Create room"
          value={roomName()}
          onInput={(e) => setRoomName(e.currentTarget.value)}
        />
        <button
          class="px-3 py-2 rounded-xl bg-accent text-sm font-semibold hover:bg-accent-soft transition shadow-xl"
          onClick={handleCreateRoom}
        >
          +
        </button>
      </div>

      <div class="space-y-2 mb-6 max-h-48 overflow-y-auto pr-1 scrollbar">
        <For
          each={props.rooms}
          fallback={<p class="text-gray-500 text-sm">No rooms yet. Create one!</p>}
        >
          {(room) => (
            <button
              class={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left border transition ${
                props.selectedRoom === room._id
                  ? "border-accent-soft bg-accent-dark/30"
                  : "border-white/5 hover:border-accent-soft"
              }`}
              onClick={() => props.onSelectRoom(room._id)}
            >
              <div class="flex items-center gap-2">
                <img src={roomIcon} class="w-5 h-5" alt="Room icon" />
                <span class="font-medium">{room.name}</span>
              </div>
              <span class="text-xs text-gray-400">
                {props.roomUsers[room._id]?.length || 0} online
              </span>
            </button>
          )}
        </For>
      </div>

      <div class="flex items-center gap-2 mb-2">
        <img src={userIcon} class="w-5 h-5" alt="DM" />
        <h4 class="font-semibold">Direct Messages</h4>
      </div>
      <div class="flex gap-2 mb-3">
        <input
          class="flex-1 bg-background/70 rounded-xl px-3 py-2 text-sm border border-white/5 focus:border-accent-soft outline-none"
          placeholder="Start with user"
          value={dmName()}
          onInput={(e) => setDmName(e.currentTarget.value)}
        />
        <button
          class="px-3 py-2 rounded-xl bg-accent text-sm font-semibold hover:bg-accent-soft transition shadow-xl"
          onClick={handleStartDM}
        >
          Go
        </button>
      </div>
      <div class="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar">
        <For
          each={props.directList}
          fallback={<p class="text-gray-500 text-sm">No direct chats</p>}
        >
          {(name) => (
            <button
              class={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left border transition ${
                props.selectedDM === name
                  ? "border-accent-soft bg-accent-dark/30"
                  : "border-white/5 hover:border-accent-soft"
              }`}
              onClick={() => props.onSelectDM(name)}
            >
              <div class="w-2 h-2 rounded-full bg-accent-soft"></div>
              <span class="font-medium">{name}</span>
            </button>
          )}
        </For>
      </div>

      <div class="mt-6">
        <div class="flex items-center gap-2 text-sm text-gray-400 mb-2">
          <span class="w-2 h-2 rounded-full bg-green-400"></span> Online users
        </div>
        <div class="flex flex-wrap gap-2">
          <For each={props.onlineUsers}>
            {(u) => (
              <button
                class="px-3 py-1 rounded-full bg-gray-800 text-xs border border-white/5 hover:border-accent-soft transition"
                disabled={u === props.currentUser}
                onClick={() => props.onSelectDM(u)}
              >
                {u}
              </button>
            )}
          </For>
          <Show when={props.onlineUsers.length === 0}>
            <span class="text-xs text-gray-500">None</span>
          </Show>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
