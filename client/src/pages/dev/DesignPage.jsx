import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import ButtonSheet from '@/pages/dev/sections/ButtonSheet.jsx'
import ContentSheet from '@/pages/dev/sections/ContentSheet.jsx'
import DataSheet from '@/pages/dev/sections/DataSheet.jsx'
import FormSheet from '@/pages/dev/sections/FormSheet.jsx'
import IssueComponentsSheet from '@/pages/dev/sections/IssueComponentsSheet.jsx'
import IssueMarkSheet from '@/pages/dev/sections/IssueMarkSheet.jsx'
import LayoutSheet from '@/pages/dev/sections/LayoutSheet.jsx'
import MotionSheet from '@/pages/dev/sections/MotionSheet.jsx'
import TokenSheet from '@/pages/dev/sections/TokenSheet.jsx'
import TypeSpecimen from '@/pages/dev/sections/TypeSpecimen.jsx'

const INSTITUTION = import.meta.env.VITE_INSTITUTION_NAME
const SECTIONS = [
  ['tokens', 'Colours'],
  ['type', 'Type'],
  ['buttons', 'Buttons'],
  ['forms', 'Forms'],
  ['content', 'Content'],
  ['data', 'Data'],
  ['marks', 'Marks'],
  ['issue-components', 'Issues'],
  ['layout', 'Layout'],
  ['motion', 'Motion'],
]

/**
 * Dev-only design proposal (README P1-08, §14.1): the "Campus Gazette" tokens and
 * the first drafts of the components, for the owner to approve before other pages.
 */
export default function DesignPage() {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-rule">
        <div className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12">
          <p className="label-caps">{INSTITUTION} · Design proposal for owner review</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            CampusFix, “Campus Gazette”
          </h1>
          <p className="mt-3 max-w-prose text-lg text-ink-2">
            A printed notice board meets an operations desk: serif headlines, hairline rules, a warm
            paper background, crisp tables and honest status marks.
          </p>
          <Link
            to={ROUTES.DESIGN_ISSUE}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
          >
            See the sample Issue detail page
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <nav aria-label="Sections" className="mt-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-accent underline underline-offset-4">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex max-w-content flex-col gap-12 px-4 py-10 sm:px-6">
        <TokenSheet />
        <TypeSpecimen />
        <ButtonSheet />
        <FormSheet />
        <ContentSheet />
        <DataSheet />
        <IssueMarkSheet />
        <IssueComponentsSheet />
        <LayoutSheet institution={INSTITUTION} />
        <MotionSheet />
      </main>
    </div>
  )
}
