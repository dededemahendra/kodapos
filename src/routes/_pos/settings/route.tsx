import { createFileRoute, Outlet } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { SettingsModal } from '~/components/settings/settings-modal';

export const Route = createFileRoute('/_pos/settings')({
  component: SettingsLayout,
});

function SettingsLayout() {
  const cafe = useQuery(api.cafes.myCafe, {});

  // Onboarding walks through these pages as full screens of its own.
  if (cafe && !cafe.setupCompletedAt) {
    return (
      <div className="p-6">
        <Outlet />
      </div>
    );
  }

  return (
    <SettingsModal>
      <Outlet />
    </SettingsModal>
  );
}
