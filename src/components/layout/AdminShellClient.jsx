'use client';

import { useState, useSyncExternalStore } from 'react';
import { AdminOfflineProvider } from '@/components/providers/AdminOfflineProvider';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { ROLES } from '@/config/roles';

const SIDEBAR_STORAGE_KEY = 'sukaluyu_admin_sidebar_open';
const SIDEBAR_EVENT = 'sukaluyu:sidebar-change';

function subscribeSidebar(callback) {
  window.addEventListener(SIDEBAR_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getSidebarSnapshot() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function AdminShellClient({ profile, modules, children }) {
  const sidebarOpen = useSyncExternalStore(subscribeSidebar, getSidebarSnapshot, () => true);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleToggleDesktop() {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(!sidebarOpen));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Abaikan error storage
    }
  }

  const canUseMasagiSync =
    profile?.role === ROLES.SUPERADMIN || profile?.role === ROLES.ADMIN_MASAGI;

  return (
    <AdminOfflineProvider enableMasagiSync={canUseMasagiSync}>
      <div className="flex h-dvh w-full overflow-hidden bg-canvas text-text-primary">
        <AdminSidebar
          modules={modules}
          isOpen={sidebarOpen}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex h-dvh min-w-0 flex-1 flex-col">
          <AdminTopbar
            profile={profile}
            isSidebarOpen={sidebarOpen}
            showSyncControls={canUseMasagiSync}
            onToggleDesktop={handleToggleDesktop}
            onOpenMobile={() => setMobileOpen(true)}
          />
          <main className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 lg:p-6">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </AdminOfflineProvider>
  );
}
