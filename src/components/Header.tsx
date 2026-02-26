'use client';

import OfflineBadge from '@/components/OfflineBadge';

type HeaderProps = {
  userName?: string | null;
  userPhotoURL?: string | null;
  onSignOut: () => Promise<void>;
};

export default function Header({ userName, userPhotoURL, onSignOut }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Device Syncro</h1>
          {userName && <p className="text-xs text-slate-500">{userName}</p>}
        </div>

        <div className="flex items-center gap-2">
          <OfflineBadge />
          {userPhotoURL ? (
            <img
              src={userPhotoURL}
              alt="user avatar"
              className="h-11 w-11 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700">
              U
            </div>
          )}
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            ログアウト
          </button>
        </div>
      </div>
    </header>
  );
}
