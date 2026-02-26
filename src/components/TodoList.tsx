'use client';

import TodoItem from '@/components/TodoItem';
import { Todo } from '@/types/todo';

type TodoListProps = {
  incompleteTodos: Todo[];
  completedTodos: Todo[];
  onToggle: (todoId: string, completed: boolean) => Promise<void>;
  onDelete: (todoId: string) => Promise<void>;
  onDeleteCompleted: () => Promise<void>;
};

export default function TodoList({
  incompleteTodos,
  completedTodos,
  onToggle,
  onDelete,
  onDeleteCompleted
}: TodoListProps) {
  if (incompleteTodos.length === 0 && completedTodos.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
        タスクがありません。上のフィールドから追加しましょう！
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">未完了 ({incompleteTodos.length})</h2>
        {incompleteTodos.length === 0 ? (
          <p className="rounded-lg bg-slate-100 px-3 py-4 text-sm text-slate-500">未完了タスクはありません。</p>
        ) : (
          <ul className="space-y-2">
            {incompleteTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-700">完了済み ({completedTodos.length})</h2>
          <button
            type="button"
            onClick={() => void onDeleteCompleted()}
            disabled={completedTodos.length === 0}
            className="min-h-11 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
          >
            一括削除
          </button>
        </div>

        {completedTodos.length === 0 ? (
          <p className="rounded-lg bg-slate-100 px-3 py-4 text-sm text-slate-500">完了済みタスクはありません。</p>
        ) : (
          <ul className="space-y-2">
            {completedTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
