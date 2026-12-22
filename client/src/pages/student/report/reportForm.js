import { PRIORITY } from '@/domain/constants.js'

/** Empty report form; urgency starts at Medium (README §7.1). */
export const DEFAULT_VALUES = {
  categoryId: '',
  blockId: '',
  floorId: '',
  roomId: '',
  locationDetail: '',
  title: '',
  description: '',
  urgency: PRIORITY.MEDIUM,
  photos: [],
  consent: false,
}

/** setValue options for fields set by hand: validate now and count as a change. */
export const DIRTY = { shouldValidate: true, shouldDirty: true }

/** "C-204 · Data Science Lab" for a room id, from the location tree (README §7.3). */
export function findRoomLabel(locations, roomId) {
  for (const block of locations ?? []) {
    for (const floor of block.floors ?? []) {
      const room = floor.rooms.find((r) => r.id === roomId)
      if (room) return room.name ? `${room.code} · ${room.name}` : room.code
    }
  }
  return ''
}

/** The message for the photo field: about the list, or else about the first bad photo in it. */
export const photosError = (error) =>
  error?.message ?? (Array.isArray(error) ? error.find(Boolean)?.message : undefined)
