import { useState } from 'react'
import Checkbox from '@/components/ui/Checkbox.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Select from '@/components/ui/Select.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { PRIORITIES, PRIORITY, PRIORITY_LABEL, TEXT_LIMITS } from '@/domain/constants.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

// A few blocks from README §7.3, only to show the select; the real tree arrives in P1-12.
const BLOCK_OPTIONS = [
  { value: 'A', label: 'Academic Block A' },
  { value: 'C', label: 'Lab Complex C' },
  { value: 'H1', label: "Boys' Hostel H1" },
  { value: 'H2', label: "Girls' Hostel H2" },
]
const URGENCY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

export default function FormSheet() {
  const [description, setDescription] = useState(
    'The ceiling fan makes a loud grinding noise and wobbles badly.',
  )
  const [urgency, setUrgency] = useState(PRIORITY.MEDIUM)
  const [consent, setConsent] = useState(false)

  return (
    <DesignSection
      id="forms"
      title="Form controls"
      intro="Every control has a visible label. Hints and errors sit under the field and are linked to it for screen readers. Borders measure at least 3:1."
    >
      <div className="grid max-w-3xl gap-6 md:grid-cols-2">
        <FormField
          label="Title"
          hint={`${TEXT_LIMITS.TITLE_MIN}–${TEXT_LIMITS.TITLE_MAX} characters`}
        >
          {(field) => (
            <Input {...field} defaultValue="Ceiling fan in C-204 grinding and wobbling" />
          )}
        </FormField>
        <FormField
          label="Title (with an error)"
          error={`At least ${TEXT_LIMITS.TITLE_MIN} characters`}
        >
          {(field) => <Input {...field} defaultValue="Fan" />}
        </FormField>
        <FormField label="Block">
          {(field) => (
            <Select
              {...field}
              options={BLOCK_OPTIONS}
              placeholder="Choose a block"
              defaultValue=""
            />
          )}
        </FormField>
        <FormField label="Room (disabled until a floor is chosen)">
          {(field) => (
            <Select {...field} options={[]} placeholder="Choose a floor first" disabled />
          )}
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Description" hint="Say what is wrong and since when.">
            {(field) => (
              <Textarea
                {...field}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={TEXT_LIMITS.DESCRIPTION_MAX}
              />
            )}
          </FormField>
        </div>
        <div className="md:col-span-2">
          <SegmentedControl
            legend="Urgency"
            name="urgency"
            options={URGENCY_OPTIONS}
            value={urgency}
            onChange={setUrgency}
            hint={
              urgency === PRIORITY.CRITICAL ? 'Use Critical only for safety hazards.' : undefined
            }
          />
        </div>
        <div className="md:col-span-2">
          <Checkbox
            label="I confirm this report is accurate."
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
        </div>
      </div>
    </DesignSection>
  )
}
