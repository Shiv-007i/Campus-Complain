import FormField from '@/components/ui/FormField.jsx'
import Select from '@/components/ui/Select.jsx'
import { formatLocationLabel } from '@/domain/format.js'

/**
 * Cascading Block → Floor → Room/Area picker (README §7.1, §7.3).
 * Free-text locations are never allowed; changing a parent clears its children.
 *
 * locations: [{ id, code, name, floors: [{ id, label, rooms: [{ id, code, name }] }] }]
 * value:     { blockId, floorId, roomId }
 * errors:    { blockId?, floorId?, roomId? }
 */
export default function LocationPicker({
  locations = [],
  value = { blockId: '', floorId: '', roomId: '' },
  onChange,
  errors = {},
  disabled = false,
}) {
  const selectedBlock = locations.find((b) => b.id === value.blockId) ?? null
  const floors = selectedBlock?.floors ?? []
  const selectedFloor = floors.find((f) => f.id === value.floorId) ?? null
  const rooms = selectedFloor?.rooms ?? []

  const blockOptions = locations.map((block) => ({
    value: block.id,
    label: `${block.name} (${block.code})`,
  }))
  const floorOptions = floors.map((floor) => ({
    value: floor.id,
    label: floor.label === 'G' ? 'Ground floor (G)' : `Floor ${floor.label}`,
  }))
  const roomOptions = rooms.map((room) => ({
    value: room.id,
    label: formatLocationLabel(room),
  }))

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FormField label="Block" error={errors.blockId}>
        {(field) => (
          <Select
            {...field}
            name="blockId"
            value={value.blockId ?? ''}
            options={blockOptions}
            placeholder="Select block"
            disabled={disabled}
            onChange={(event) => onChange({ blockId: event.target.value, floorId: '', roomId: '' })}
          />
        )}
      </FormField>

      <FormField label="Floor" error={selectedBlock && errors.floorId}>
        {(field) => (
          <Select
            {...field}
            name="floorId"
            value={value.floorId ?? ''}
            options={floorOptions}
            placeholder={selectedBlock ? 'Select floor' : 'Choose a block first'}
            disabled={disabled || !selectedBlock}
            onChange={(event) =>
              onChange({ blockId: value.blockId, floorId: event.target.value, roomId: '' })
            }
          />
        )}
      </FormField>

      <FormField label="Room or area" error={selectedFloor && errors.roomId}>
        {(field) => (
          <Select
            {...field}
            name="roomId"
            value={value.roomId ?? ''}
            options={roomOptions}
            placeholder={selectedFloor ? 'Select room or area' : 'Choose a floor first'}
            disabled={disabled || !selectedFloor}
            onChange={(event) =>
              onChange({
                blockId: value.blockId,
                floorId: value.floorId,
                roomId: event.target.value,
              })
            }
          />
        )}
      </FormField>
    </div>
  )
}
