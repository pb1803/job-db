'use client';

import { logoutAction } from '@/lib/auth';
import Button from '@/components/ui/Button';

export default function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="ghost" size="sm">
        Sign Out
      </Button>
    </form>
  );
}