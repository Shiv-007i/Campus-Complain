import MobileNav from '@/components/layout/MobileNav.jsx'
import Sidebar from '@/components/layout/Sidebar.jsx'
import { STUDENT_NAV } from '@/components/layout/studentNav.js'
import TopBar from '@/components/layout/TopBar.jsx'
import { ROUTES } from '@/app/routes.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

export default function LayoutSheet({ institution }) {
  return (
    <DesignSection
      id="layout"
      title="Sidebar, top bar and mobile navigation"
      intro="Desktop (1024 px and up) has the full 240 px sidebar; tablets get an icon rail; phones get a bottom bar instead. Resize the window to see each. Links go to pages built from P1-15."
    >
      <div className="flex h-[26rem] overflow-hidden border border-rule bg-paper">
        <Sidebar
          items={STUDENT_NAV}
          currentPath={ROUTES.STUDENT_COMPLAINTS}
          institution={institution}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            userName="Aarav Mehta"
            unreadCount={2}
            notificationsPath={ROUTES.STUDENT_NOTIFICATIONS}
          />
          <div className="flex-1 p-6">
            <p className="font-display text-[1.75rem] leading-[1.15] font-semibold text-ink">
              My complaints
            </p>
            <p className="mt-2 text-ink-2">Page content sits in a 1200 px column.</p>
          </div>
          <MobileNav items={STUDENT_NAV} currentPath={ROUTES.STUDENT_COMPLAINTS} />
        </div>
      </div>
    </DesignSection>
  )
}
