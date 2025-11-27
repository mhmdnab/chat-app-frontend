import { Component, createSignal } from "solid-js";
import userIcon from "../icons/user.svg";

type Props = {
  onLogin: (username: string) => void;
};

const Login: Component<Props> = (props) => {
  const [username, setUsername] = createSignal("");
  const [error, setError] = createSignal("");
  const [loading, setLoading] = createSignal(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError("");
    if (!username().trim()) {
      setError("Username required");
      return;
    }
    setLoading(true);
    props.onLogin(username().trim());
    setLoading(false);
  };

  return (
    <div class="grid place-items-center">
      <div class="w-full max-w-md glass rounded-2xl p-8 border border-white/5">
        <div class="flex items-center gap-3 mb-6">
          <img src={userIcon} class="w-8 h-8" alt="User icon" />
          <div>
            <p class="text-sm text-gray-400">Welcome to</p>
            <h2 class="text-xl font-semibold">Solid Realtime Chat</h2>
          </div>
        </div>
        <form class="space-y-4" onSubmit={handleSubmit}>
          <label class="block">
            <span class="text-sm text-gray-300">Username</span>
            <div class="mt-2 flex items-center gap-2 bg-background/70 border border-white/5 rounded-xl px-3 py-2 focus-within:border-accent-soft transition">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4Zm0 2c-3.33 0-6 2-6 4v2h12v-2c0-2-2.67-4-6-4Z" />
              </svg>
              <input
                class="w-full bg-transparent outline-none text-white placeholder:text-gray-600"
                placeholder="Pick a handle"
                value={username()}
                onInput={(e) => setUsername(e.currentTarget.value)}
              />
            </div>
          </label>
          <Show when={error()}>
            <p class="text-red-400 text-sm">{error()}</p>
          </Show>
          <button
            type="submit"
            disabled={loading()}
            class="w-full py-3 rounded-xl bg-gradient-to-r from-accent to-accent-soft font-semibold shadow-xl hover:from-accent-soft hover:to-accent-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading() ? "Connecting..." : "Enter chat"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
