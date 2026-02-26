import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

const TODOS_COLLECTION = 'todos';

export async function addTodo(userId: string, title: string): Promise<void> {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new Error('タスクタイトルを入力してください。');
  }
  if (trimmed.length > 200) {
    throw new Error('タスクタイトルは200文字以内にしてください。');
  }

  await addDoc(collection(db, TODOS_COLLECTION), {
    userId,
    title: trimmed,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function toggleTodo(todoId: string, completed: boolean): Promise<void> {
  await updateDoc(doc(db, TODOS_COLLECTION, todoId), {
    completed,
    updatedAt: serverTimestamp()
  });
}

export async function deleteTodo(todoId: string): Promise<void> {
  await deleteDoc(doc(db, TODOS_COLLECTION, todoId));
}

export async function deleteCompletedTodos(userId: string): Promise<void> {
  const todosRef = collection(db, TODOS_COLLECTION);
  const completedQuery = query(todosRef, where('userId', '==', userId), where('completed', '==', true));
  const snapshot = await getDocs(completedQuery);

  const batch = writeBatch(db);
  snapshot.docs.forEach((todoDoc) => {
    batch.delete(todoDoc.ref);
  });

  await batch.commit();
}
