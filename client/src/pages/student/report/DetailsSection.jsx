import Card from '@/components/ui/Card.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { PRIORITIES, PRIORITY, PRIORITY_LABEL, TEXT_LIMITS } from '@/domain/constants.js'

const URGENCY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

/** Section 3 of the report form: title, description with counter, urgency (README §7.1). */
export default function DetailsSection({ form, descriptionLength, urgency }) {
  const { register, setValue, errors } = form
  return (
    <Card title="3. Details">
      <div className="flex flex-col gap-4">
        <FormField
          label="Title"
          hint={`${TEXT_LIMITS.TITLE_MIN}–${TEXT_LIMITS.TITLE_MAX} characters.`}
          error={errors.title?.message}
        >
          {(field) => (
            <Input
              {...field}
              {...register('title')}
              maxLength={TEXT_LIMITS.TITLE_MAX}
              placeholder="e.g. Ceiling fan wobbling in C-204"
            />
          )}
        </FormField>
        <FormField
          label="Description"
          hint="Describe what happened and whether it affects safety or classes."
          error={errors.description?.message}
        >
          {(field) => (
            <Textarea
              {...field}
              {...register('description')}
              maxLength={TEXT_LIMITS.DESCRIPTION_MAX}
              count={descriptionLength}
              rows={5}
            />
          )}
        </FormField>
        <SegmentedControl
          legend="Suggested urgency"
          name="urgency"
          options={URGENCY_OPTIONS}
          value={urgency}
          onChange={(value) =>
            setValue('urgency', value, { shouldValidate: true, shouldDirty: true })
          }
          hint={
            urgency === PRIORITY.CRITICAL
              ? 'Use Critical only for safety hazards.'
              : 'The coordinator sets the final priority when verifying.'
          }
        />
      </div>
    </Card>
  )
}
