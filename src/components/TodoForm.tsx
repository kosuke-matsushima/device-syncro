'use client';

import { FormEvent, useState } from 'react';

type TodoFormProps = {
  onAdd: (title: string) => Promise<void>;
  disabled?: boolean;
};

export default function TodoForm({ onAdd, disabled = false }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting || disabled) {
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(trimmed);
      setTitle('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="タスクを入力..."
        maxLength={200}
        className="h-11 w-full rounded-lg border border-slate-300 px-4 text-sm outline-none ring-brand-500 transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2"
      />
      <button
        type="submit"
        disabled={disabled || submitting || title.trim().length === 0}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? '...' : '+'}
      </button>
    </form>
  );
}
