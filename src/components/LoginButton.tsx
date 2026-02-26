'use client';

type LoginButtonProps = {
  onClick: () => Promise<void>;
  loading?: boolean;
};

export default function LoginButton({ onClick, loading = false }: LoginButtonProps) {
  return (
    <button
      type="button"
      onClick={() => void onClick()}
      disabled={loading}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="text-base">G</span>
      <span>{loading ? 'ログイン中...' : 'Google でログイン'}</span>
    </button>
  );
}
