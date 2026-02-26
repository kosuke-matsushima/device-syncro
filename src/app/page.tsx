'use client';

import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import Header from '@/components/Header';
import TodoForm from '@/components/TodoForm';
import TodoList from '@/components/TodoList';
import { useAuth } from '@/hooks/useAuth';
import { useTodos } from '@/hooks/useTodos';
import { addTodo, deleteCompletedTodos, deleteTodo, toggleTodo } from '@/lib/todo-service';

export default function HomePage() {
  const { user, signOut } = useAuth();
  const { incompleteTodos, completedTodos, loading, error } = useTodos(user?.uid);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAddTodo = async (title: string) => {
    if (!user?.uid) {
      return;
    }
    try {
      setActionError(null);
      await addTodo(user.uid, title);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'タスク追加に失敗しました。');
    }
  };

  const handleToggleTodo = async (todoId: string, completed: boolean) => {
    try {
      setActionError(null);
      await toggleTodo(todoId, completed);
    } catch {
      setActionError('タスク更新に失敗しました。');
    }
  };

  const handleDeleteTodo = async (todoId: string) => {
    try {
      setActionError(null);
      await deleteTodo(todoId);
    } catch {
      setActionError('タスク削除に失敗しました。');
    }
  };

  const handleDeleteCompleted = async () => {
    if (!user?.uid) {
      return;
    }
    try {
      setActionError(null);
      await deleteCompletedTodos(user.uid);
    } catch {
      setActionError('完了済みタスクの一括削除に失敗しました。');
    }
  };

  const handleSignOut = async () => {
    try {
      setActionError(null);
      await signOut();
    } catch {
      setActionError('ログアウトに失敗しました。');
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50">
        <Header userName={user?.displayName} userPhotoURL={user?.photoURL} onSignOut={handleSignOut} />

        <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <TodoForm onAdd={handleAddTodo} disabled={!user} />
          </section>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-brand-600" />
            </div>
          ) : (
            <section className="space-y-4">
              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}
              {actionError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {actionError}
                </p>
              )}
              <TodoList
                incompleteTodos={incompleteTodos}
                completedTodos={completedTodos}
                onToggle={handleToggleTodo}
                onDelete={handleDeleteTodo}
                onDeleteCompleted={handleDeleteCompleted}
              />
            </section>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
