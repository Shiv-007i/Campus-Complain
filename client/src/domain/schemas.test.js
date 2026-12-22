import { ACTION, PRIORITY, REJECT_REASON } from '@/domain/constants.js'
import {
  ESCALATION_SCHEMAS,
  TRANSITION_SCHEMAS,
  ackSchema,
  commentSchema,
  editIssueSchema,
  loginSchema,
  reportIssueSchema,
  toFieldErrors,
} from '@/domain/schemas.js'

const MB = 1024 * 1024
const photo = (type = 'image/jpeg', size = 200 * 1024) => ({ name: 'photo', type, size })

const validReport = {
  categoryId: 'ELEC',
  blockId: 'blk_c',
  floorId: 'flr_c_2',
  roomId: 'rm_c_204',
  locationDetail: 'near the window, 3rd bench',
  title: 'Ceiling fan grinding in C-204',
  description: 'The ceiling fan makes a loud grinding noise and wobbles badly during labs.',
  urgency: PRIORITY.MEDIUM,
  photos: [photo()],
  consent: true,
}

/** Field errors for a failed parse, e.g. { title: 'At least 8 characters' }. */
const errorsFor = (schema, data) => toFieldErrors(schema.safeParse(data).error)

describe('loginSchema (README §13.1)', () => {
  it.each(['2599900000001', 'CRD-001', 'STF-010', 'ADM-001', '  CRD-005  '])(
    'accepts %s',
    (identifier) => {
      expect(loginSchema.safeParse({ identifier, password: 'Coord@123' }).success).toBe(true)
    },
  )

  it.each(['259990000001', '25999000000011', 'XYZ-001', 'CRD-01', ''])(
    'rejects %s',
    (identifier) => {
      expect(errorsFor(loginSchema, { identifier, password: 'x' })).toHaveProperty('identifier')
    },
  )

  it('accepts small letters and stores the ID in capitals', () => {
    expect(loginSchema.parse({ identifier: 'crd-001', password: 'x' }).identifier).toBe('CRD-001')
  })

  it('requires a password', () => {
    expect(errorsFor(loginSchema, { identifier: 'CRD-001', password: '' })).toHaveProperty(
      'password',
    )
  })
})

describe('reportIssueSchema (README §7.1)', () => {
  it('accepts a complete report and defaults urgency to MEDIUM', () => {
    const { urgency: _omit, ...withoutUrgency } = validReport
    const result = reportIssueSchema.safeParse(withoutUrgency)
    expect(result.success).toBe(true)
    expect(result.data.urgency).toBe(PRIORITY.MEDIUM)
  })

  it('treats the location detail as optional', () => {
    const { locationDetail: _omit, ...rest } = validReport
    expect(reportIssueSchema.safeParse(rest).success).toBe(true)
  })

  it.each([
    ['categoryId', ''],
    ['blockId', ''],
    ['floorId', ''],
    ['roomId', ''],
    ['urgency', 'URGENT'],
  ])('rejects an invalid %s', (field, value) => {
    expect(errorsFor(reportIssueSchema, { ...validReport, [field]: value })).toHaveProperty(field)
  })

  it('enforces title length 8–80 after trimming', () => {
    expect(errorsFor(reportIssueSchema, { ...validReport, title: '  Short  ' })).toEqual({
      title: 'At least 8 characters',
    })
    expect(errorsFor(reportIssueSchema, { ...validReport, title: 'x'.repeat(81) })).toEqual({
      title: 'At most 80 characters',
    })
    expect(reportIssueSchema.safeParse({ ...validReport, title: 'x'.repeat(80) }).success).toBe(
      true,
    )
  })

  it('enforces description length 20–1000', () => {
    expect(errorsFor(reportIssueSchema, { ...validReport, description: 'x'.repeat(19) })).toEqual({
      description: 'At least 20 characters',
    })
    expect(
      errorsFor(reportIssueSchema, { ...validReport, description: 'x'.repeat(1001) }),
    ).toHaveProperty('description')
  })

  it('limits the location detail to 80 characters', () => {
    expect(
      errorsFor(reportIssueSchema, { ...validReport, locationDetail: 'x'.repeat(81) }),
    ).toHaveProperty('locationDetail')
  })

  it('requires 1 to 3 photos', () => {
    expect(errorsFor(reportIssueSchema, { ...validReport, photos: [] })).toEqual({
      photos: 'Add at least 1 photo',
    })
    expect(
      errorsFor(reportIssueSchema, {
        ...validReport,
        photos: [photo(), photo(), photo(), photo()],
      }),
    ).toEqual({ photos: 'Add at most 3 photos' })
  })

  it('accepts JPG, PNG and WebP up to 5 MB, and a real File', () => {
    const file = new File(['x'], 'fan.png', { type: 'image/png' })
    const photos = [photo('image/webp', 5 * MB), file]
    expect(reportIssueSchema.safeParse({ ...validReport, photos }).success).toBe(true)
  })

  it('rejects other image types and photos over 5 MB', () => {
    expect(errorsFor(reportIssueSchema, { ...validReport, photos: [photo('image/gif')] })).toEqual({
      photos: 'Use a JPG, PNG or WebP image',
    })
    expect(
      errorsFor(reportIssueSchema, { ...validReport, photos: [photo('image/jpeg', 5 * MB + 1)] }),
    ).toEqual({ photos: 'Each photo must be 5 MB or smaller' })
  })

  it('requires the consent checkbox', () => {
    expect(errorsFor(reportIssueSchema, { ...validReport, consent: false })).toEqual({
      consent: 'Please confirm this report is accurate',
    })
  })

  it('reports every invalid field at once', () => {
    const errors = errorsFor(reportIssueSchema, {})
    expect(Object.keys(errors).sort()).toEqual(
      [
        'blockId',
        'categoryId',
        'consent',
        'description',
        'floorId',
        'photos',
        'roomId',
        'title',
      ].sort(),
    )
  })
})

describe('editIssueSchema (README §7.6)', () => {
  it('accepts a partial edit of the editable fields', () => {
    expect(editIssueSchema.safeParse({ title: 'Ceiling fan grinding badly' }).success).toBe(true)
  })

  it('still applies the field rules', () => {
    expect(errorsFor(editIssueSchema, { description: 'too short' })).toHaveProperty('description')
  })

  it('ignores fields a reporter cannot edit', () => {
    const result = editIssueSchema.safeParse({ title: 'Ceiling fan grinding badly', roomId: 'x' })
    expect(result.data).not.toHaveProperty('roomId')
  })
})

describe('transition inputs (README §4.2)', () => {
  const parse = (action, data) => TRANSITION_SCHEMAS[action].safeParse(data)

  it('has a schema for every transition action', () => {
    for (const action of [
      ACTION.VERIFY,
      ACTION.REJECT,
      ACTION.WITHDRAW,
      ACTION.ASSIGN,
      ACTION.REASSIGN,
      ACTION.START,
      ACTION.RESOLVE,
      ACTION.CONFIRM_FIX,
      ACTION.REOPEN,
    ]) {
      expect(TRANSITION_SCHEMAS[action]).toBeDefined()
    }
  })

  it('Verify needs a final priority; the note is optional', () => {
    expect(parse(ACTION.VERIFY, { priority: PRIORITY.HIGH }).success).toBe(true)
    expect(parse(ACTION.VERIFY, { note: 'Checked on site' }).success).toBe(false)
  })

  it('Reject needs a reason and a note of at least 10 characters', () => {
    expect(
      parse(ACTION.REJECT, { rejectReason: REJECT_REASON.INVALID, note: 'Not a campus issue.' })
        .success,
    ).toBe(true)
    expect(
      toFieldErrors(
        parse(ACTION.REJECT, { rejectReason: REJECT_REASON.INVALID, note: 'No' }).error,
      ),
    ).toEqual({ note: 'At least 10 characters' })
  })

  it('Reject as DUPLICATE must link the original issue', () => {
    const duplicate = {
      rejectReason: REJECT_REASON.DUPLICATE,
      note: 'Same fan as the earlier one.',
    }
    expect(toFieldErrors(parse(ACTION.REJECT, duplicate).error)).toEqual({
      duplicateOfId: 'Choose the original issue',
    })
    expect(parse(ACTION.REJECT, { ...duplicate, duplicateOfId: 'iss_007' }).success).toBe(true)
  })

  it('Withdraw, Start and Confirm fix need nothing', () => {
    expect(parse(ACTION.WITHDRAW, {}).success).toBe(true)
    expect(parse(ACTION.START, {}).success).toBe(true)
    expect(parse(ACTION.CONFIRM_FIX, {}).success).toBe(true)
  })

  it('Assign needs a staff member; Reassign also needs a note', () => {
    expect(parse(ACTION.ASSIGN, { assigneeId: 'stf_001' }).success).toBe(true)
    expect(parse(ACTION.ASSIGN, {}).success).toBe(false)
    expect(toFieldErrors(parse(ACTION.REASSIGN, { assigneeId: 'stf_002' }).error)).toHaveProperty(
      'note',
    )
    expect(
      parse(ACTION.REASSIGN, { assigneeId: 'stf_002', note: 'Electrician on leave' }).success,
    ).toBe(true)
  })

  it('Resolve needs a note of at least 10 characters', () => {
    expect(parse(ACTION.RESOLVE, { note: 'Fixed' }).success).toBe(false)
    expect(parse(ACTION.RESOLVE, { note: 'Replaced the fan bearing.' }).success).toBe(true)
  })

  it('Reopen needs a reason of at least 20 characters', () => {
    expect(parse(ACTION.REOPEN, { note: 'Still broken.' }).success).toBe(false)
    expect(parse(ACTION.REOPEN, { note: 'The fan started grinding again today.' }).success).toBe(
      true,
    )
  })
})

describe('escalation, acknowledgement and comment inputs (README §6.3, §12.1)', () => {
  it('needs an escalation reason of at least 20 characters', () => {
    const reminder = ESCALATION_SCHEMAS.REMINDER
    expect(reminder.safeParse({ reason: 'Too slow.' }).success).toBe(false)
    expect(reminder.safeParse({ reason: 'Nobody has verified this for two days.' }).success).toBe(
      true,
    )
  })

  it('needs all three parts of an application to the admin (D-028)', () => {
    const result = ESCALATION_SCHEMAS.STUDENT_APPLICATION.safeParse({
      reason: 'The room is dark since last Monday.',
    })
    expect(Object.keys(toFieldErrors(result.error))).toEqual(['tried', 'wanted'])
  })

  it('accepts a review from 1 to 5 only', () => {
    expect(
      TRANSITION_SCHEMAS[ACTION.CONFIRM_FIX].safeParse({ rating: 5, feedback: 'Quick work' })
        .success,
    ).toBe(true)
    expect(TRANSITION_SCHEMAS[ACTION.CONFIRM_FIX].safeParse({ rating: 6 }).success).toBe(false)
    expect(TRANSITION_SCHEMAS[ACTION.CONFIRM_FIX].safeParse({ rating: 0 }).success).toBe(false)
  })

  it('needs an acknowledgement note of at least 10 characters', () => {
    expect(ackSchema.safeParse({ note: 'Noted' }).success).toBe(false)
    expect(ackSchema.safeParse({ note: 'Electrician sent today.' }).success).toBe(true)
  })

  it('accepts comments of 1 to 500 characters', () => {
    const empty = commentSchema.safeParse({ body: '   ' })
    expect(empty.success).toBe(false)
    expect(toFieldErrors(empty.error)).toEqual({ body: 'Required' })
    expect(commentSchema.safeParse({ body: 'x'.repeat(500) }).success).toBe(true)
    expect(commentSchema.safeParse({ body: 'x'.repeat(501) }).success).toBe(false)
  })
})

describe('toFieldErrors', () => {
  it('returns an empty object when there is no error', () => {
    expect(toFieldErrors(undefined)).toEqual({})
  })
})
