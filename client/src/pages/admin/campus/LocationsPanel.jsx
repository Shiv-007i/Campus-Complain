import { Plus } from 'lucide-react'
import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import FormField from '@/components/ui/FormField.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import Select from '@/components/ui/Select.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useLocations } from '@/hooks/useMeta.js'
import { PlaceDialog, RemovePlaceDialog } from '@/pages/admin/campus/PlaceDialogs.jsx'

const floorName = (floor) => (floor.label === 'G' ? 'Ground floor' : `Floor ${floor.label}`)

/** The Block → Floor → Room tree students choose from (§7.3), one block at a time. */
export default function LocationsPanel() {
  const { data: blocks, isLoading, isError, error, refetch } = useLocations()
  const [blockId, setBlockId] = useState(null)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)

  if (isLoading) {
    return (
      <SkeletonGroup>
        <Skeleton className="h-80 w-full" />
      </SkeletonGroup>
    )
  }
  if (isError) return <LoadError title="Could not load locations" error={error} onRetry={refetch} />

  const block = blocks.find((b) => b.id === blockId) ?? blocks[0]
  const actionsFor = (kind, place, name) => (
    <span className="flex shrink-0">
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Edit ${name}`}
        onClick={() => setEditing({ kind, place })}
      >
        Edit
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Remove ${name}`}
        onClick={() => setRemoving({ kind, place })}
      >
        Remove
      </Button>
    </span>
  )

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-80">
          <FormField label="Block">
            {(aria) => (
              <Select
                {...aria}
                value={block?.id ?? ''}
                onChange={(event) => setBlockId(event.target.value)}
                options={blocks.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
              />
            )}
          </FormField>
        </div>
        {block && actionsFor('blocks', block, block.name)}
        <Button variant="secondary" onClick={() => setEditing({ kind: 'blocks' })}>
          <Plus aria-hidden="true" className="size-4" />
          Add block
        </Button>
      </div>

      {block?.floors.map((floor) => (
        <section key={floor.id} aria-labelledby={`floor-${floor.id}`} className="panel p-5 sm:p-6">
          <SectionHead id={`floor-${floor.id}`} title={floorName(floor)}>
            {actionsFor('floors', floor, floorName(floor))}
          </SectionHead>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {floor.rooms.map((room) => (
              <li
                key={room.id}
                className="flex items-center justify-between gap-3 border-t border-rule py-1"
              >
                <span className="min-w-0 text-sm">
                  <span className="font-mono text-ink-2">{room.code}</span> {room.name}
                </span>
                {actionsFor('rooms', room, room.code)}
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() => setEditing({ kind: 'rooms', parent: { floorId: floor.id } })}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add room
          </Button>
        </section>
      ))}

      {block && (
        <div>
          <Button
            variant="secondary"
            onClick={() => setEditing({ kind: 'floors', parent: { blockId: block.id } })}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add floor to {block.name}
          </Button>
        </div>
      )}
      <PlaceDialog target={editing} onClose={() => setEditing(null)} />
      <RemovePlaceDialog target={removing} onClose={() => setRemoving(null)} />
    </div>
  )
}
