import { formatLocationLabel } from '@/domain/format.js'

const room = (id, code, name) => ({ id, code, name })

/**
 * Fictional structured campus location tree (README §7.3).
 * Shape: Block → Floor → Room/Area, each with stable id and human code.
 */
export const LOCATIONS = [
  {
    id: 'blk_a',
    code: 'A',
    name: 'Academic Block A',
    floors: [
      {
        id: 'fl_a_g',
        label: 'G',
        rooms: [
          room('rm_a_001', 'A-001', 'Lecture Hall 1'),
          room('rm_a_002', 'A-002', 'Lecture Hall 2'),
          room('rm_a_g_wr_m', 'A-G-WR-M', 'Washroom (Men)'),
          room('rm_a_g_wr_f', 'A-G-WR-F', 'Washroom (Women)'),
        ],
      },
      {
        id: 'fl_a_1',
        label: '1',
        rooms: [
          room('rm_a_101', 'A-101', 'Classroom'),
          room('rm_a_102', 'A-102', 'Classroom'),
          room('rm_a_1_cor', 'A-1-COR', 'Corridor'),
        ],
      },
      {
        id: 'fl_a_2',
        label: '2',
        rooms: [
          room('rm_a_201', 'A-201', 'Classroom'),
          room('rm_a_204', 'A-204', 'Classroom'),
          room('rm_a_2_cor', 'A-2-COR', 'Corridor'),
        ],
      },
      {
        id: 'fl_a_3',
        label: '3',
        rooms: [
          room('rm_a_302', 'A-302', 'Classroom'),
          room('rm_a_306', 'A-306', 'Tutorial Room'),
          room('rm_a_3_wr', 'A-3-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_a_4',
        label: '4',
        rooms: [
          room('rm_a_401', 'A-401', 'Classroom'),
          room('rm_a_410', 'A-410', 'Classroom'),
        ],
      },
    ],
  },
  {
    id: 'blk_b',
    code: 'B',
    name: 'Academic Block B',
    floors: [
      {
        id: 'fl_b_g',
        label: 'G',
        rooms: [
          room('rm_b_g_sem', 'B-G-SEM', 'Seminar Hall'),
          room('rm_b_g_lobby', 'B-G-LOBBY', 'Main Lobby'),
        ],
      },
      {
        id: 'fl_b_1',
        label: '1',
        rooms: [
          room('rm_b_102', 'B-102', 'Classroom'),
          room('rm_b_105', 'B-105', 'Faculty Wing Corridor'),
        ],
      },
      {
        id: 'fl_b_2',
        label: '2',
        rooms: [
          room('rm_b_201', 'B-201', 'Classroom'),
          room('rm_b_204', 'B-204', 'Classroom'),
        ],
      },
      {
        id: 'fl_b_3',
        label: '3',
        rooms: [
          room('rm_b_304', 'B-304', 'Classroom'),
          room('rm_b_310', 'B-310', 'Project Room'),
        ],
      },
    ],
  },
  {
    id: 'blk_c',
    code: 'C',
    name: 'Lab Complex C',
    floors: [
      {
        id: 'fl_c_g',
        label: 'G',
        rooms: [
          room('rm_c_002', 'C-002', 'Hardware Lab'),
          room('rm_c_g_wr', 'C-G-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_c_1',
        label: '1',
        rooms: [
          room('rm_c_101', 'C-101', 'Programming Lab 1'),
          room('rm_c_104', 'C-104', 'Programming Lab 2'),
        ],
      },
      {
        id: 'fl_c_2',
        label: '2',
        rooms: [
          room('rm_c_204', 'C-204', 'Data Science Lab'),
          room('rm_c_206', 'C-206', 'AI Systems Lab'),
        ],
      },
      {
        id: 'fl_c_3',
        label: '3',
        rooms: [
          room('rm_c_305', 'C-305', 'Networks Lab'),
          room('rm_c_3_cor', 'C-3-COR', 'Corridor'),
        ],
      },
    ],
  },
  {
    id: 'blk_lib',
    code: 'LIB',
    name: 'Library',
    floors: [
      {
        id: 'fl_lib_g',
        label: 'G',
        rooms: [
          room('rm_lib_read', 'LIB-G-READ', 'Reading Hall'),
          room('rm_lib_per', 'LIB-G-PER', 'Periodicals'),
        ],
      },
      {
        id: 'fl_lib_1',
        label: '1',
        rooms: [
          room('rm_lib_dig', 'LIB-1-DIG', 'Digital Library'),
          room('rm_lib_ref', 'LIB-1-REF', 'Reference Section'),
        ],
      },
    ],
  },
  {
    id: 'blk_h1',
    code: 'H1',
    name: "Boys' Hostel H1",
    floors: [
      {
        id: 'fl_h1_g',
        label: 'G',
        rooms: [
          room('rm_h1_g_mess', 'H1-G-MESS', 'Dining Mess'),
          room('rm_h1_g_common', 'H1-G-COMMON', 'Common Room'),
        ],
      },
      {
        id: 'fl_h1_1',
        label: '1',
        rooms: [
          room('rm_h1_112', 'H1-112', 'Hostel Room'),
          room('rm_h1_1_wr', 'H1-1-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_h1_2',
        label: '2',
        rooms: [
          room('rm_h1_214', 'H1-214', 'Hostel Room'),
          room('rm_h1_2_wr', 'H1-2-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_h1_3',
        label: '3',
        rooms: [
          room('rm_h1_308', 'H1-308', 'Hostel Room'),
          room('rm_h1_3_cor', 'H1-3-COR', 'Corridor'),
        ],
      },
      {
        id: 'fl_h1_4',
        label: '4',
        rooms: [
          room('rm_h1_402', 'H1-402', 'Hostel Room'),
          room('rm_h1_4_wr', 'H1-4-WR', 'Floor Washroom'),
        ],
      },
    ],
  },
  {
    id: 'blk_h2',
    code: 'H2',
    name: "Girls' Hostel H2",
    floors: [
      {
        id: 'fl_h2_g',
        label: 'G',
        rooms: [
          room('rm_h2_g_common', 'H2-G-COMMON', 'Common Room'),
          room('rm_h2_g_mess', 'H2-G-MESS', 'Dining Mess'),
        ],
      },
      {
        id: 'fl_h2_1',
        label: '1',
        rooms: [
          room('rm_h2_104', 'H2-104', 'Hostel Room'),
          room('rm_h2_1_wr', 'H2-1-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_h2_2',
        label: '2',
        rooms: [
          room('rm_h2_210', 'H2-210', 'Hostel Room'),
          room('rm_h2_2_cor', 'H2-2-COR', 'Corridor'),
        ],
      },
      {
        id: 'fl_h2_3',
        label: '3',
        rooms: [
          room('rm_h2_305', 'H2-305', 'Hostel Room'),
          room('rm_h2_3_wr', 'H2-3-WR', 'Floor Washroom'),
        ],
      },
      {
        id: 'fl_h2_4',
        label: '4',
        rooms: [
          room('rm_h2_408', 'H2-408', 'Hostel Room'),
          room('rm_h2_4_wr', 'H2-4-WR', 'Floor Washroom'),
        ],
      },
    ],
  },
  {
    id: 'blk_caf',
    code: 'CAF',
    name: 'Cafeteria',
    floors: [
      {
        id: 'fl_caf_g',
        label: 'G',
        rooms: [
          room('rm_caf_seat', 'CAF-SEAT', 'Seating'),
          room('rm_caf_cnt', 'CAF-CNT', 'Counter'),
          room('rm_caf_wc', 'CAF-WC', 'Water Cooler Point'),
        ],
      },
    ],
  },
  {
    id: 'blk_spt',
    code: 'SPT',
    name: 'Sports Complex',
    floors: [
      {
        id: 'fl_spt_g',
        label: 'G',
        rooms: [
          room('rm_spt_court', 'SPT-COURT', 'Indoor Court'),
          room('rm_spt_gym', 'SPT-GYM', 'Gym'),
          room('rm_spt_ch', 'SPT-CH', 'Changing Room'),
        ],
      },
    ],
  },
  {
    id: 'blk_adm',
    code: 'ADM',
    name: 'Admin Block',
    floors: [
      {
        id: 'fl_adm_g',
        label: 'G',
        rooms: [
          room('rm_adm_acc', 'ADM-ACC', 'Accounts'),
          room('rm_adm_exam', 'ADM-EXAM', 'Exam Cell'),
        ],
      },
      {
        id: 'fl_adm_1',
        label: '1',
        rooms: [room('rm_adm_aud', 'ADM-AUD', 'Auditorium')],
      },
    ],
  },
  {
    id: 'blk_out',
    code: 'OUT',
    name: 'Outdoor',
    floors: [
      {
        id: 'fl_out_g',
        label: 'G',
        rooms: [
          room('rm_out_gate', 'OUT-GATE', 'Main Gate'),
          room('rm_out_p1', 'OUT-P1', 'Parking P1'),
          room('rm_out_lawn', 'OUT-LAWN', 'Central Lawn'),
          room('rm_out_path_c', 'OUT-PATH-C', 'Pathway near C Block'),
        ],
      },
    ],
  },
]

/** Flat lookup map from roomId → { blockId, floorId, roomId, label }. */
export function buildLocationIndex(locations = LOCATIONS) {
  const byRoomId = new Map()
  for (const block of locations) {
    for (const floor of block.floors) {
      for (const rm of floor.rooms) {
        byRoomId.set(rm.id, {
          blockId: block.id,
          floorId: floor.id,
          roomId: rm.id,
          blockCode: block.code,
          roomCode: rm.code,
          label: formatLocationLabel(rm),
        })
      }
    }
  }
  return byRoomId
}

export const buildLocations = () => structuredClone(LOCATIONS)
