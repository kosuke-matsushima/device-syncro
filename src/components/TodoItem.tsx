'use client';

import { Todo } from '@/types/todo';

type TodoItemProps = {
  todo: Todo;
  onToggle: (todoId: string, completed: boolean) => Promise<void>;
  onDelete: (todoId: string) => Promise<void>;
};

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <button
        type="button"
        onClick={() => void onToggle(todo.id, !todo.completed)}
        className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 text-sm transition hover:bg-slate-100"
        aria-label={todo.completed ? '未完了に戻す' : '完了にする'}
      >
        {todo.completed ? '☑' : '☐'}
      </button>

      <p
        className={`flex-1 break-words text-sm ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}
      >
        {todo.title}
      </p>

      <button
        type="button"
        onClick={() => void onDelete(todo.id)}
        className="flex h-11 w-11 items-center justify-center rounded-md border border-rose-200 text-sm text-rose-600 transition hover:bg-rose-50"
        aria-label="タスクを削除"
      >
        🗑
      </button>
    </li>
  );
}
