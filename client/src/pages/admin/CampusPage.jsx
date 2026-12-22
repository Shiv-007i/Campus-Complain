import PageHeader from '@/components/layout/PageHeader.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { useUrlFilters } from '@/hooks/useUrlFilters.js'
import CategoriesPanel from '@/pages/admin/campus/CategoriesPanel.jsx'
import LocationsPanel from '@/pages/admin/campus/LocationsPanel.jsx'

const TABS = [
  { value: 'categories', label: 'Categories' },
  { value: 'locations', label: 'Locations' },
]

/** The fixed lists behind every report: categories and places (P4-02, §7.3, §7.4). */
export default function CampusPage() {
  const { params: url, update } = useUrlFilters()
  const tab = url.get('tab') === 'locations' ? 'locations' : 'categories'
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Campus setup"
        subtitle="The categories and places students choose from when they report an issue."
      />
      <Tabs label="Campus setup" tabs={TABS} value={tab} onChange={(next) => update({ tab: next })}>
        {tab === 'categories' ? <CategoriesPanel /> : <LocationsPanel />}
      </Tabs>
    </div>
  )
}
