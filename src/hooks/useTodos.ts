'use client';

import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Todo } from '@/types/todo';

type UseTodosResult = {
  todos: Todo[];
  incompleteTodos: Todo[];
  completedTodos: Todo[];
  loading: boolean;
  error: string | null;
};

export function useTodos(userId: string | undefined): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setTodos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const todosQuery = query(
      collection(db, 'todos'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      todosQuery,
      (snapshot) => {
        const nextTodos = snapshot.docs.map((todoDoc) => {
          const data = todoDoc.data();
          return {
            id: todoDoc.id,
            userId: data.userId,
            title: data.title,
            completed: data.completed,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
          } as Todo;
        });

        setTodos(nextTodos);
        setLoading(false);
      },
      () => {
        setError('タスクの同期に失敗しました。ネットワーク状態を確認してください。');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  const incompleteTodos = useMemo(() => todos.filter((todo) => !todo.completed), [todos]);
  const completedTodos = useMemo(() => todos.filter((todo) => todo.completed), [todos]);

  return { todos, incompleteTodos, completedTodos, loading, error };
}
