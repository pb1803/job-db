'use client';

import { lockAppAction } from '@/lib/auth';
import { useTransition } from 'react';

export default function LockButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={() => {
        startTransition(async () => {
          await lockAppAction();
        });
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        className="text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-50"
      >
        {isPending ? 'Locking...' : 'Lock'}
      </button>
    </form>
  );
}
