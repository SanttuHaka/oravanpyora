"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  BarChart3,
  ListTodo,
  ChevronRight,
  ChevronLeft,
  History,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LuckySpinner } from "@/components/LuckySpinner";
import { useTodos } from "@/context/TodosContext";
import { fireConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";

function AddTodoForm({ onSubmit }) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const added = onSubmit(value);
    if (added) {
      setValue("");
      inputRef.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Input
        id="new-todo"
        ref={inputRef}
        type="text"
        autoComplete="off"
        placeholder="Mitä pitää tehdä?"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full"
      />
      <Button type="submit" size="default" className="w-full">
        <Plus className="size-4" />
        Lisää
      </Button>
    </form>
  );
}

function TodoItem({ task, onToggle, onRemove, onCompleteCelebrate, showCheckbox = true }) {
  const lastPointerRef = useRef(null);

  const handlePointerDown = (e) => {
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleChange = () => {
    const wasDone = task.done;
    onToggle(task.id);
    if (!wasDone && onCompleteCelebrate) {
      onCompleteCelebrate(lastPointerRef.current);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      onPointerDown={handlePointerDown}
      className="flex items-center gap-3 rounded-base border-2 border-border bg-card py-2 pl-3 pr-2"
    >
      {showCheckbox && (
        <Checkbox
          id={task.id}
          checked={task.done}
          onCheckedChange={handleChange}
          className="shrink-0 cursor-pointer"
        />
      )}
      <Label
        htmlFor={task.id}
        className={cn(
          "min-w-0 flex-1 cursor-pointer font-base text-sm",
          task.done && "text-muted-foreground line-through"
        )}
      >
        {task.title}
      </Label>
      <Button
        type="button"
        variant="neutral"
        size="icon"
        onClick={() => onRemove(task.id)}
        className="shrink-0 h-8 w-8"
        aria-label="Poista"
      >
        <Trash2 className="size-4" />
      </Button>
    </motion.div>
  );
}

function TasksPanel({ 
  activeTodos, 
  completedTodos, 
  addTodo, 
  toggleTodo, 
  removeTodo, 
  clearCompleted, 
  handleCompleteCelebrate 
}) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="flex flex-col h-full">
      {/* Lisää uusi tehtävä */}
      <div className="pb-3">
        <AddTodoForm onSubmit={addTodo} />
      </div>

      {/* Välilehdet */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <Button
          variant={!showHistory ? "default" : "neutral"}
          size="sm"
          onClick={() => setShowHistory(false)}
          className="text-xs px-2"
        >
          <ListChecks className="size-3 mr-1 shrink-0" />
          <span className="truncate">Tehtävät ({activeTodos.length})</span>
        </Button>
        <Button
          variant={showHistory ? "default" : "neutral"}
          size="sm"
          onClick={() => setShowHistory(true)}
          className="text-xs px-2"
        >
          <History className="size-3 mr-1 shrink-0" />
          <span className="truncate">Historia ({completedTodos.length})</span>
        </Button>
      </div>

      {/* Sisältö ScrollAreassa */}
      <ScrollArea className="flex-1 h-[380px] rounded-base border-2 border-border p-3">
        <div className="pr-2">
          {!showHistory ? (
            // Aktiiviset tehtävät
            <ul className="space-y-2">
              <AnimatePresence mode="popLayout">
                {activeTodos.length === 0 ? (
                  <motion.li
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-base border-2 border-dashed border-border bg-muted/30 py-6 text-center text-sm text-muted-foreground"
                  >
                    Ei tehtäviä.
                  </motion.li>
                ) : (
                  activeTodos.map((task) => (
                    <li key={task.id}>
                      <TodoItem
                        task={task}
                        onToggle={toggleTodo}
                        onRemove={removeTodo}
                        onCompleteCelebrate={handleCompleteCelebrate}
                      />
                    </li>
                  ))
                )}
              </AnimatePresence>
            </ul>
          ) : (
            // Historia (valmiit tehtävät)
            <div className="space-y-3">
              {completedTodos.length === 0 ? (
                <div className="rounded-base border-2 border-dashed border-border bg-muted/30 py-6 text-center text-sm text-muted-foreground">
                  Ei valmistuneita tehtäviä.
                </div>
              ) : (
                <>
                  <ul className="space-y-2">
                    <AnimatePresence mode="popLayout">
                      {completedTodos.map((task) => (
                        <li key={task.id}>
                          <TodoItem
                            task={task}
                            onToggle={toggleTodo}
                            onRemove={removeTodo}
                            showCheckbox={true}
                          />
                        </li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <Button
                    variant="neutral"
                    size="sm"
                    onClick={clearCompleted}
                    className="w-full"
                  >
                    <Trash2 className="size-4 mr-1" />
                    Tyhjennä historia
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function Home() {
  const {
    todos,
    activeTodos,
    completedCount,
    hydrated,
    addTodo,
    toggleTodo,
    removeTodo,
    clearCompleted,
  } = useTodos();

  const [spinTrigger, setSpinTrigger] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Erota valmiit tehtävät
  const completedTodos = todos.filter(t => t.done);

  const handleCompleteCelebrate = useCallback((burstPosition) => {
    fireConfetti(burstPosition);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === "Space" && activeTodos.length > 0) {
        const target = e.target;
        if (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setSpinTrigger((t) => t + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTodos.length]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-pulse rounded-base border-2 border-border bg-main" />
      </div>
    );
  }

  const tasksPanelProps = {
    activeTodos,
    completedTodos,
    addTodo,
    toggleTodo,
    removeTodo,
    clearCompleted,
    handleCompleteCelebrate,
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="sticky top-0 z-20 border-b-2 border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex">
            <h1 className="font-heading text-xl sm:text-2xl tracking-tight text-foreground">
              Oravanpyörä
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Mobile: Sheet trigger */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="neutral" size="sm" className="lg:hidden">
                  <ListTodo className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] sm:w-[400px] p-0 flex flex-col">
                <SheetHeader className="p-4 pb-2 border-b-2 border-border shrink-0">
                  <SheetTitle className="text-left">Tehtävät</SheetTitle>
                </SheetHeader>
                <div className="p-4 flex-1 overflow-hidden">
                  <TasksPanel {...tasksPanelProps} />
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop: Toggle sidebar */}
            <Button 
              variant="neutral" 
              size="sm" 
              className="hidden lg:flex"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <ListTodo className="size-4" />
              {sidebarOpen ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </Button>

            {/* Stats dialog */}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="neutral" size="sm">
                  <BarChart3 className="size-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Tilastot</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                  {[
                    { label: "Kaikki tehtävät", value: todos.length },
                    { label: "Kesken", value: activeTodos.length },
                    { label: "Valmiit", value: completedCount },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between rounded-base border-2 border-border bg-secondary-background p-4"
                    >
                      <span className="text-sm text-muted-foreground">
                        {stat.label}
                      </span>
                      <span className="font-heading text-2xl text-foreground">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-center text-xs text-muted-foreground/60 pt-2">
                  Oravanpyörän kärsinyt:{" "}
                  <a 
                    href="https://github.com/SanttuHaka" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline hover:text-muted-foreground transition-colors"
                  >
                    SanttuHaka
                  </a>
                </p>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 lg:py-6 min-h-[calc(100vh-64px)] lg:min-h-0">
        <div className="flex gap-6 lg:gap-8 h-full">
          {/* Spinneri - keskellä */}
          <section className={cn(
            "flex flex-1 flex-col items-center justify-center py-4 min-h-[calc(100vh-120px)] lg:min-h-0",
            sidebarOpen ? "lg:pr-4" : ""
          )}>
            <LuckySpinner
              items={activeTodos}
              spinTrigger={spinTrigger}
              onSpinnerClick={() => setSpinTrigger((t) => t + 1)}
              className="w-full"
            />
          </section>

          {/* Desktop: Tehtävät sivupalkissa */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="hidden lg:block overflow-hidden"
              >
                <div className="w-80">
                  <Card className="border-2 border-border h-[580px] flex flex-col">
                    <CardHeader className="pb-3 shrink-0">
                      <CardTitle className="text-lg">Tehtävät</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                      <TasksPanel {...tasksPanelProps} />
                    </CardContent>
                  </Card>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
