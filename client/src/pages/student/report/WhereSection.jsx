import DuplicateWarning from '@/components/issue/DuplicateWarning.jsx'
import LocationPicker from '@/components/issue/LocationPicker.jsx'
import Card from '@/components/ui/Card.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { TEXT_LIMITS } from '@/domain/constants.js'

/**
 * Section 2 of the report form: cascading location, optional detail, and the
 * duplicate panel once a category and room are chosen (README §7.3, §7.5).
 */
export default function WhereSection({ form, locations, location, duplicates }) {
  const { register, setValue, errors } = form
  const set = (name, value) => setValue(name, value, { shouldValidate: true, shouldDirty: true })
  return (
    <Card title="2. Where is it?">
      <div className="flex flex-col gap-4">
        <LocationPicker
          locations={locations}
          value={location}
          onChange={(next) => {
            set('blockId', next.blockId)
            set('floorId', next.floorId)
            set('roomId', next.roomId)
          }}
          errors={{
            blockId: errors.blockId?.message,
            floorId: errors.floorId?.message,
            roomId: errors.roomId?.message,
          }}
        />
        <FormField
          label="Location detail (optional)"
          hint="For example: near the window, third bench."
          error={errors.locationDetail?.message}
        >
          {(field) => (
            <Input
              {...field}
              {...register('locationDetail')}
              maxLength={TEXT_LIMITS.LOCATION_DETAIL_MAX}
              placeholder="Optional extra spot hint"
            />
          )}
        </FormField>
      </div>
      <DuplicateWarning {...duplicates} />
    </Card>
  )
}
