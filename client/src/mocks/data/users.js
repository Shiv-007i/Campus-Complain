import { CATEGORIES, ROLE } from '@/domain/constants.js'

const MALE_FIRST = [
  'Aarav',
  'Vivaan',
  'Kabir',
  'Rohan',
  'Aditya',
  'Arjun',
  'Siddharth',
  'Karan',
  'Pranav',
  'Nikhil',
  'Harsh',
  'Dev',
  'Yash',
  'Varun',
  'Aryan',
  'Rishabh',
  'Tanmay',
  'Samarth',
  'Kunal',
  'Manav',
  'Akash',
  'Gaurav',
  'Tushar',
  'Aniket',
  'Dhruv',
  'Shreyas',
  'Mihir',
  'Sahil',
  'Omkar',
  'Chirag',
  'Parth',
  'Naman',
  'Kartik',
  'Tejas',
  'Aayush',
  'Vedant',
  'Mayank',
  'Utkarsh',
  'Arnav',
  'Sujal',
  'Sanket',
  'Mohit',
  'Raghav',
]

const FEMALE_FIRST = [
  'Ishita',
  'Ananya',
  'Sneha',
  'Diya',
  'Kavya',
  'Meera',
  'Riya',
  'Tanvi',
  'Neha',
  'Pooja',
  'Priya',
  'Shruti',
  'Aisha',
  'Sanya',
  'Nandini',
  'Aditi',
  'Kriti',
  'Divya',
  'Bhavna',
  'Simran',
  'Mansi',
  'Pallavi',
  'Roshni',
  'Sakshi',
  'Avni',
  'Swati',
  'Ira',
  'Zoya',
  'Gauri',
  'Prachi',
  'Ritika',
  'Aakanksha',
  'Chhavi',
  'Deepika',
  'Esha',
  'Hema',
  'Jhanvi',
  'Komal',
  'Lavanya',
  'Muskan',
  'Nidhi',
  'Payal',
]

const LAST_NAMES = [
  'Mehta',
  'Rao',
  'Siddiqui',
  'Iyer',
  'Gill',
  'Kulkarni',
  'Sharma',
  'Verma',
  'Patel',
  'Nair',
  'Deshmukh',
  'Joshi',
  'Gupta',
  'Reddy',
  'Chaudhary',
  'Malhotra',
  'Bhat',
  'Menon',
  'Saxena',
  'Kaur',
  'Tiwari',
  'Mishra',
  'Jain',
  'Kapoor',
  'Bose',
  'Sen',
  'Pillai',
  'Bansal',
  'Arora',
  'Srivastava',
  'Pandey',
  'Chopra',
  'Khanna',
  'Tripathi',
  'Dubey',
  'Garg',
  'Bhatia',
  'Dutta',
  'Thakur',
  'Rana',
  'Rawat',
  'Kamat',
  'Hegde',
  'Shetty',
  'Chauhan',
  'Ahluwalia',
  'Bajaj',
  'Sood',
  'Nanda',
  'Sethi',
  'Mittal',
  'Goyal',
  'Aggarwal',
  'Sinha',
  'Jha',
  'Prasad',
  'Roy',
  'Ghosh',
  'Banerjee',
  'Mukherjee',
  'Chatterjee',
  'Das',
  'Saha',
  'Biswas',
  'Dey',
  'Pawar',
  'Jadhav',
  'Shinde',
  'Patil',
  'Bhosale',
  'Kale',
  'Sawant',
  'Naik',
  'Gowda',
  'Murthy',
  'Kishore',
  'Subramanian',
  'Krishnan',
  'Venkatesh',
  'Rajan',
  'Madan',
  'Bedi',
  'Vohra',
  'Saini',
  'Lamba',
]

const studentEmail = (first, last) =>
  `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@students.demo.edu`

function sectionForIndex(num) {
  if (num <= 30) return 'CSE-DS A'
  if (num <= 60) return 'CSE-DS B'
  return 'CSE A'
}

function hostelRoomFor(index, gender, rng) {
  // Primary demo student (index 1, Aarav Mehta) is always in H1-214 (§8.3).
  if (index === 1) return 'H1-214'
  // Roughly 40% hostellers overall.
  if (rng.next() > 0.4) return null
  const prefix = gender === 'M' ? 'H1' : 'H2'
  const floor = rng.int(1, 4)
  const roomNo = rng.int(1, 18)
  return `${prefix}-${floor}${String(roomNo).padStart(2, '0')}`
}

/**
 * Generates the exact 101 demo accounts required by README §8.1:
 * 85 students, 5 coordinators, 10 staff and 1 admin.
 */
export function buildUsers(rng) {
  const students = []
  const usedNames = new Set()
  const usedEmails = new Set()
  const lastPool = rng.shuffle(LAST_NAMES)

  for (let i = 1; i <= 85; i += 1) {
    let first
    let last
    let gender
    if (i === 1) {
      first = 'Aarav'
      last = 'Mehta'
      gender = 'M'
    } else {
      gender = i % 2 === 0 ? 'F' : 'M'
      const firstPool = gender === 'M' ? MALE_FIRST : FEMALE_FIRST
      const idx = Math.floor((i - 2) / 2)
      first = firstPool[idx % firstPool.length]
      last = lastPool[(i - 1) % lastPool.length]
      if (`${first} ${last}` === 'Aarav Mehta' || usedNames.has(`${first} ${last}`)) {
        last = lastPool[(i + 17) % lastPool.length]
      }
    }
    const name = `${first} ${last}`
    usedNames.add(name)
    let email = studentEmail(first, last)
    if (usedEmails.has(email)) {
      email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@students.demo.edu`
    }
    usedEmails.add(email)

    const identifier = `25999${String(i).padStart(8, '0')}`
    students.push({
      id: `stu_${String(i).padStart(3, '0')}`,
      role: ROLE.STUDENT,
      identifier,
      name,
      email,
      password: 'Student@123',
      section: sectionForIndex(i),
      hostelRoom: hostelRoomFor(i, gender, rng),
      trade: null,
      categoryIds: [],
    })
  }

  const coordinatorSpecs = [
    { id: 'crd_001', identifier: 'CRD-001', name: 'Meera Joshi', email: 'meera.joshi@demo.edu' },
    { id: 'crd_002', identifier: 'CRD-002', name: 'Rajesh Nair', email: 'rajesh.nair@demo.edu' },
    {
      id: 'crd_003',
      identifier: 'CRD-003',
      name: 'Smita Kulkarni',
      email: 'smita.kulkarni@demo.edu',
    },
    {
      id: 'crd_004',
      identifier: 'CRD-004',
      name: 'Vikram Deshmukh',
      email: 'vikram.deshmukh@demo.edu',
    },
    { id: 'crd_005', identifier: 'CRD-005', name: 'Anjali Menon', email: 'anjali.menon@demo.edu' },
  ]
  const coordinators = coordinatorSpecs.map((spec) => ({
    ...spec,
    role: ROLE.COORDINATOR,
    password: 'Coord@123',
    section: null,
    hostelRoom: null,
    trade: null,
    categoryIds: CATEGORIES.filter((c) => c.coordinatorId === spec.identifier).map((c) => c.id),
  }))

  const staffSpecs = [
    ['STF-001', 'Ravi Kumar', 'Electrician', ['ELEC']],
    ['STF-002', 'Suresh Yadav', 'Electrician', ['ELEC']],
    ['STF-003', 'Mahesh Pawar', 'Plumber', ['PLMB']],
    ['STF-004', 'Dinesh Chauhan', 'Plumber', ['PLMB']],
    ['STF-005', 'Ashok Vishwakarma', 'Carpenter', ['FURN']],
    ['STF-006', 'Ramesh Sharma', 'Carpenter', ['FURN']],
    ['STF-007', 'Sunita Devi', 'Housekeeping Supervisor', ['HKSP']],
    ['STF-008', 'Kavita Verma', 'Housekeeping Supervisor', ['HKSP']],
    ['STF-009', 'Arvind Rao', 'IT Technician', ['ITNW', 'CLEQ', 'OTHR']],
    ['STF-010', 'Deepak Tiwari', 'IT Technician', ['ITNW', 'CLEQ', 'OTHR']],
  ]
  const staff = staffSpecs.map(([identifier, name, trade, categoryIds], index) => ({
    id: `stf_${String(index + 1).padStart(3, '0')}`,
    role: ROLE.STAFF,
    identifier,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@demo.edu`,
    password: 'Staff@123',
    section: null,
    hostelRoom: null,
    trade,
    categoryIds,
  }))

  const admin = {
    id: 'adm_001',
    role: ROLE.ADMIN,
    identifier: 'ADM-001',
    name: 'Dr. Hemant Gokhale',
    email: 'admin@demo.edu',
    password: 'Admin@123',
    section: null,
    hostelRoom: null,
    trade: null,
    categoryIds: CATEGORIES.map((c) => c.id),
  }

  return [...students, ...coordinators, ...staff, admin]
}
