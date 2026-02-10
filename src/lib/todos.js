const STORAGE_KEY = "oravanpyora_todos";
const STORAGE_KEY_GUEST = "oravanpyora_guest_todos";

export function getStoredTodos(isGuest = true) {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(isGuest ? STORAGE_KEY_GUEST : STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setStoredTodos(todos, isGuest = true) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      isGuest ? STORAGE_KEY_GUEST : STORAGE_KEY,
      JSON.stringify(todos)
    );
  } catch (_) {}
}

export function createTask({ id = crypto.randomUUID(), title, done = false, createdAt = Date.now() }) {
  return { id, title: title?.trim() || "", done: !!done, createdAt };
}

export function getActiveTodos(todos) {
  return todos.filter((t) => !t.done);
}

export function getCompletedTodos(todos) {
  return todos.filter((t) => t.done);
}

export function getCompletedCount(todos) {
  return todos.filter((t) => t.done).length;
}
