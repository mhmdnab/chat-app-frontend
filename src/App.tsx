import {
  Component,
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
} from "solid-js";
import { io, Socket } from "socket.io-client";
import axios from "axios";
import "./styles/tailwind.css";
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import chatIcon from "./icons/chat.svg";

export type ChatMessage = {
  _id?: string;
  sender: string;
  content: string;
  roomId?: string;
  participants?: string[];
  timestamp: string | Date;
};

export type Room = {
  _id: string;
  name: string;
  members: string[];
};

const API_URL =
  import.meta.env.VITE_API_URL || "https://chat-app-backend-ek3u.onrender.com";

const App: Component = () => {
  const [user, setUser] = createSignal<{
    username: string;
    sessionId: string;
  } | null>(null);
  const [socket, setSocket] = createSignal<Socket | null>(null);
  const [rooms, setRooms] = createSignal<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = createSignal<string | null>(null);
  const [selectedDM, setSelectedDM] = createSignal<string | null>(null);
  const [messageStore, setMessageStore] = createSignal<
    Record<string, ChatMessage[]>
  >({});
  const [messages, setMessages] = createSignal<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = createSignal<string[]>([]);
  const [roomUsers, setRoomUsers] = createSignal<Record<string, string[]>>({});
  const [directList, setDirectList] = createSignal<string[]>([]);
  const [typingMap, setTypingMap] = createSignal<Record<string, string[]>>({});

  const currentKey = createMemo(() => {
    if (selectedRoom()) return `room:${selectedRoom()}`;
    if (selectedDM()) return `dm:${selectedDM()}`;
    return "";
  });

  createEffect(() => {
    const key = currentKey();
    setMessages(messageStore()[key] || []);
  });

  const connectSocket = (username: string, sessionId: string) => {
    const s = io(API_URL, {
      query: { username, sessionId },
    });

    s.on("message", (msg: ChatMessage) => {
      const key = msg.roomId ? `room:${msg.roomId}` : "";
      if (!key) return;
      setMessageStore((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), msg],
      }));
    });

    s.on("private_message", (msg: ChatMessage) => {
      const other =
        msg.participants?.find((p) => p !== username) ||
        (msg.sender === username ? selectedDM() : msg.sender) ||
        msg.sender;
      const key = `dm:${other}`;
      setMessageStore((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), msg],
      }));
      if (!directList().includes(other)) {
        setDirectList((prev) => [...prev, other]);
      }
    });

    s.on(
      "typing",
      (data: {
        roomId?: string;
        sender: string;
        to?: string;
        isPrivate?: boolean;
      }) => {
        const key = data.isPrivate
          ? `dm:${data.sender}`
          : data.roomId
          ? `room:${data.roomId}`
          : "";
        if (!key) return;
        setTypingMap((prev) => {
          const list = new Set(prev[key] || []);
          list.add(data.sender);
          return { ...prev, [key]: Array.from(list) };
        });
      }
    );

    s.on(
      "stop_typing",
      (data: {
        roomId?: string;
        sender: string;
        to?: string;
        isPrivate?: boolean;
      }) => {
        const key = data.isPrivate
          ? `dm:${data.sender}`
          : data.roomId
          ? `room:${data.roomId}`
          : "";
        if (!key) return;
        setTypingMap((prev) => {
          const list = new Set(prev[key] || []);
          list.delete(data.sender);
          return { ...prev, [key]: Array.from(list) };
        });
      }
    );

    s.on("online_users", (users: string[]) => setOnlineUsers(users));

    s.on(
      "room_users",
      ({ roomId, users }: { roomId: string; users: string[] }) => {
        setRoomUsers((prev) => ({ ...prev, [roomId]: users }));
      }
    );

    setSocket(s);
    onCleanup(() => s.disconnect());
  };

  const fetchRooms = async () => {
    const res = await axios.get(`${API_URL}/rooms`);
    setRooms(res.data);
  };

  const handleLogin = async (username: string) => {
    const res = await axios.post(`${API_URL}/login`, { username });
    const { sessionId } = res.data;
    setUser({ username, sessionId });
    await fetchRooms();
    connectSocket(username, sessionId);
  };

  const loadRoomMessages = async (roomId: string) => {
    const res = await axios.get(`${API_URL}/rooms/${roomId}/messages`);
    const msgs: ChatMessage[] = res.data;
    const key = `room:${roomId}`;
    setMessageStore((prev) => ({ ...prev, [key]: msgs }));
  };

  const loadDirectMessages = async (other: string) => {
    const res = await axios.get(
      `${API_URL}/private/${user()?.username}/${other}`
    );
    const msgs: ChatMessage[] = res.data;
    const key = `dm:${other}`;
    setMessageStore((prev) => ({ ...prev, [key]: msgs }));
  };

  const handleSelectRoom = async (roomId: string) => {
    if (!user()) return;
    const prevRoom = selectedRoom();
    setSelectedDM(null);
    setSelectedRoom(roomId);
    if (prevRoom && prevRoom !== roomId) {
      socket()?.emit("leave_room", {
        roomId: prevRoom,
        username: user()!.username,
      });
    }
    socket()?.emit("join_room", { roomId, username: user()!.username });
    await loadRoomMessages(roomId);
  };

  const handleSelectDM = async (username: string) => {
    setSelectedRoom(null);
    setSelectedDM(username);
    await loadDirectMessages(username);
    if (!directList().includes(username)) {
      setDirectList((prev) => [...prev, username]);
    }
  };

  const handleCreateRoom = async (name: string) => {
    if (!name.trim()) return;
    await axios.post(`${API_URL}/rooms`, { name });
    await fetchRooms();
  };

  const handleSendMessage = (content: string) => {
    if (!user()) return;
    if (selectedRoom()) {
      socket()?.emit("message", {
        roomId: selectedRoom(),
        content,
        sender: user()!.username,
      });
    } else if (selectedDM()) {
      socket()?.emit("private_message", {
        to: selectedDM(),
        content,
        sender: user()!.username,
      });
    }
  };

  const handleTyping = (isTyping: boolean) => {
    if (!user()) return;
    if (selectedRoom()) {
      socket()?.emit(isTyping ? "typing" : "stop_typing", {
        roomId: selectedRoom(),
        sender: user()!.username,
      });
    } else if (selectedDM()) {
      socket()?.emit(isTyping ? "typing" : "stop_typing", {
        isPrivate: true,
        to: selectedDM(),
        sender: user()!.username,
      });
    }
  };

  const currentTypingUsers = createMemo(() => typingMap()[currentKey()] || []);
  const roomTitle = createMemo(() => {
    if (selectedRoom()) {
      const room = rooms().find((r) => r._id === selectedRoom());
      return room ? `Room • ${room.name}` : "Room";
    }
    if (selectedDM()) return `Direct • ${selectedDM()}`;
    return "Select a chat";
  });

  return (
    <div class="min-h-screen bg-gradient-to-br from-background via-black to-background text-white">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <div class="flex items-center gap-3 mb-6">
          <img src={chatIcon} class="w-8 h-8" alt="Chat icon" />
          <div>
            <p class="text-accent font-semibold text-sm">Realtime</p>
            <h1 class="text-2xl font-bold">Solid Chat</h1>
          </div>
        </div>
        <Switch>
          <Match when={!user()}>
            <Login onLogin={handleLogin} />
          </Match>
          <Match when={user()}>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Sidebar
                rooms={rooms()}
                onSelectRoom={handleSelectRoom}
                onCreateRoom={handleCreateRoom}
                selectedRoom={selectedRoom()}
                selectedDM={selectedDM()}
                onSelectDM={handleSelectDM}
                onlineUsers={onlineUsers()}
                roomUsers={roomUsers()}
                directList={directList()}
                currentUser={user()!.username}
              />
              <div class="md:col-span-3">
                <ChatWindow
                  currentUser={user()!.username}
                  title={roomTitle()}
                  messages={messages()}
                  typingUsers={currentTypingUsers()}
                  onSend={handleSendMessage}
                  onTyping={handleTyping}
                  participants={
                    selectedRoom()
                      ? roomUsers()[selectedRoom()!] || []
                      : selectedDM()
                      ? [user()!.username, selectedDM()!]
                      : []
                  }
                />
              </div>
            </div>
          </Match>
        </Switch>
      </div>
    </div>
  );
};

export default App;
