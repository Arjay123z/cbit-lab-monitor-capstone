export type UnitCondition = 'Good' | 'Needs repair' | 'Out of service'

export const CONDITIONS: UnitCondition[] = ['Good', 'Needs repair', 'Out of service']

export const PARTS = ['Mouse', 'Keyboard', 'Monitor', 'Network', 'Power', 'Other'] as const
export type Part = (typeof PARTS)[number]

export type UnitFailure = {
  id: string
  part: Part
  note: string
  reportedAt: number
  resolved: boolean
}

export type UnitRecord = {
  id: string
  specs: string
  condition: UnitCondition
  failures: UnitFailure[]
}

const at = (date: string) => new Date(`${date}:00`).getTime()

const SPECS = 'Intel Core i5, 8 GB RAM, Windows 10'

function unit(
  n: number,
  condition: UnitCondition = 'Good',
  failures: UnitFailure[] = [],
): UnitRecord {
  return { id: `PC-${String(n).padStart(2, '0')}`, specs: SPECS, condition, failures }
}

function failure(
  id: string,
  part: Part,
  note: string,
  date: string,
  resolved: boolean,
): UnitFailure {
  return { id, part, note, reportedAt: at(date), resolved }
}

export const initialUnits: UnitRecord[] = [
  unit(1),
  unit(2),
  unit(3, 'Good', [
    failure('UF-1', 'Keyboard', 'Some keys did not respond. Keyboard replaced.', '2026-11-20T09:15', true),
  ]),
  unit(4, 'Needs repair', [
    failure('UF-2', 'Network', 'Lost connection during an activity.', '2026-11-27T10:40', true),
    failure('UF-3', 'Mouse', 'Mouse stopped responding.', '2026-12-08T08:30', false),
  ]),
  unit(5),
  unit(6),
  unit(7),
  unit(8),
  unit(9, 'Out of service', [
    failure('UF-4', 'Monitor', 'Screen flickers and turns off.', '2026-12-01T14:05', false),
  ]),
  unit(10),
  unit(11),
  unit(12),
]