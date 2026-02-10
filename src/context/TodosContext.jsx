"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createTask,
  getStoredTodos,
  setStoredTodos,
  getActiveTodos,
  getCompletedCount,
} from "@/lib/todos";

const TodosContext = createContext(null);

export function TodosProvider({ children }) {
  const [todos, setTodos] = useState([]);
  const [isGuest, setIsGuest] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTodos(getStoredTodos(true));
    setHydrated(true);
  }, []);

  const persist = useCallback(
    (next) => {
      setTodos((prev) => {
        const nextList = typeof next === "function" ? next(prev) : next;
        setStoredTodos(nextList, isGuest);
        return nextList;
      });
    },
    [isGuest]
  );

  const addTodo = useCallback(
    (title) => {
      const task = createTask({ title });
      if (!task.title) return null;
      persist((prev) => [...prev, task]);
      return task;
    },
    [persist]
  );

  const toggleTodo = useCallback(
    (id) => {
      persist((prev) =>
        prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      );
    },
    [persist]
  );

  const removeTodo = useCallback(
    (id) => {
      persist((prev) => prev.filter((t) => t.id !== id));
    },
    [persist]
  );

  const clearCompleted = useCallback(() => {
    persist((prev) => prev.filter((t) => !t.done));
  }, [persist]);

  const activeTodos = useMemo(() => getActiveTodos(todos), [todos]);
  const completedCount = useMemo(() => getCompletedCount(todos), [todos]);

  const value = useMemo(
    () => ({
      todos,
      activeTodos,
      completedCount,
      hydrated,
      isGuest,
      setGuest: setIsGuest,
      addTodo,
      toggleTodo,
      removeTodo,
      clearCompleted,
      persist,
    }),
    [
      todos,
      activeTodos,
      completedCount,
      hydrated,
      isGuest,
      addTodo,
      toggleTodo,
      removeTodo,
      clearCompleted,
      persist,
    ]
  );

  return (
    <TodosContext.Provider value={value}>{children}</TodosContext.Provider>
  );
}

export function useTodos() {
  const ctx = useContext(TodosContext);
  if (!ctx) throw new Error("useTodos must be used within TodosProvider");
  return ctx;
}
