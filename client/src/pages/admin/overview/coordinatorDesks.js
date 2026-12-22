/**
 * One row per coordinator: the categories they handle and what waits on them,
 * the desk with the most overdue issues first.
 * @param categories from /admin/categories (each names its coordinator)
 * @param workload   open and overdue per category, from the dashboard
 * @param reported   issues still waiting for verification
 */
export function coordinatorDesks(categories, workload, reported) {
  const desks = new Map()
  for (const category of categories) {
    const id = category.coordinator?.id ?? 'none'
    if (!desks.has(id)) {
      desks.set(id, {
        id,
        name: category.coordinator?.name ?? 'No coordinator',
        categories: [],
        awaiting: 0,
        open: 0,
        overdue: 0,
      })
    }
    const desk = desks.get(id)
    const load = workload.find((row) => row.categoryId === category.id)
    desk.categories.push(category.name)
    desk.awaiting += reported.filter((issue) => issue.categoryId === category.id).length
    desk.open += load?.open ?? 0
    desk.overdue += load?.overdue ?? 0
  }
  return [...desks.values()].sort((a, b) => b.overdue - a.overdue || b.open - a.open)
}
