import { Timestamp } from 'firebase/firestore';

export interface Todo {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CreateTodoInput = Pick<Todo, 'title'>;
