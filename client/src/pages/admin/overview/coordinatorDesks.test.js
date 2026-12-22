import { expect, test } from 'vitest'
import { coordinatorDesks } from '@/pages/admin/overview/coordinatorDesks.js'

test('adds up every category of a coordinator and puts the latest desk first', () => {
  const anjali = { id: 'crd_005', name: 'Anjali Menon' }
  const categories = [
    { id: 'CLEQ', name: 'Classroom Equipment', coordinator: anjali },
    { id: 'ELEC', name: 'Electrical', coordinator: { id: 'crd_001', name: 'Meera Joshi' } },
    { id: 'ITNW', name: 'IT and Network', coordinator: anjali },
    { id: 'LIFT', name: 'Lifts', coordinator: null },
  ]
  const workload = [
    { categoryId: 'CLEQ', open: 1, overdue: 1 },
    { categoryId: 'ELEC', open: 9, overdue: 7 },
    { categoryId: 'ITNW', open: 7, overdue: 2 },
  ]
  const reported = [{ categoryId: 'ITNW' }, { categoryId: 'CLEQ' }, { categoryId: 'ELEC' }]

  const desks = coordinatorDesks(categories, workload, reported)

  expect(desks.map((d) => [d.name, d.awaiting, d.open, d.overdue])).toEqual([
    ['Meera Joshi', 1, 9, 7],
    ['Anjali Menon', 2, 8, 3],
    ['No coordinator', 0, 0, 0],
  ])
  expect(desks[1].categories).toEqual(['Classroom Equipment', 'IT and Network'])
})
