import MobileNav from '@/components/layout/MobileNav.jsx'
import Sidebar from '@/components/layout/Sidebar.jsx'
import TopBar from '@/components/layout/TopBar.jsx'

/**
 * Page frame (README §14.4, §14.5): sidebar, top bar, a 1200 px content column,
 * and the bottom bar on phones.
 */
export default function AppShell({
  navItems,
  currentPath,
  institution,
  userName,
  userIdentifier,
  unreadCount,
  notificationsPath,
  onLogout,
  onResetDemo,
  onChangePassword,
  children,
}) {
  return (
    <div className="flex min-h-dvh bg-paper">
      <Sidebar items={navItems} currentPath={currentPath} institution={institution} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          userName={userName}
          userIdentifier={userIdentifier}
          unreadCount={unreadCount}
          notificationsPath={notificationsPath}
          onLogout={onLogout}
          onResetDemo={onResetDemo}
          onChangePassword={onChangePassword}
        />
        <main className="mx-auto w-full max-w-content flex-1 px-4 py-6 pb-24 sm:px-6 sm:pb-8 lg:py-8">
          {children}
        </main>
      </div>
      <MobileNav items={navItems} currentPath={currentPath} className="fixed inset-x-0 bottom-0" />
    </div>
  )
}
