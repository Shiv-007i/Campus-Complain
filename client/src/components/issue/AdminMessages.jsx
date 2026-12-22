import Timestamp from '@/components/issue/Timestamp.jsx'
import { ADMIN_DECISION_LABEL, ADMIN_NEED_LABEL, ESCALATION_KIND as K } from '@/domain/constants.js'
import { isForAdmin } from '@/domain/escalation.js'

function Part({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-medium text-ink-2">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-line text-ink">{children}</dd>
    </div>
  )
}

function Message({ message, now }) {
  const isApplication = message.kind === K.STUDENT_APPLICATION
  return (
    <li className="flex flex-col gap-3 rounded-sm border border-rule p-4">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-medium text-ink">
          {isApplication ? 'Application from the student' : 'Request from the coordinator'}
        </span>
        <Timestamp iso={message.createdAt} now={now} />
      </p>
      {/* The API leaves the words out for people who may not read them (D-028). */}
      {message.reason ? (
        <dl className="flex flex-col gap-3">
          {message.need && <Part label="Needs">{ADMIN_NEED_LABEL[message.need]}</Part>}
          <Part label={isApplication ? 'What happened' : 'Why'}>{message.reason}</Part>
          {message.tried && <Part label="What was already tried">{message.tried}</Part>}
          {message.wanted && <Part label="What the student wants">{message.wanted}</Part>}
          {message.ackNote && (
            <Part
              label={
                message.decision
                  ? `Admin: ${ADMIN_DECISION_LABEL[message.decision].toLowerCase()}`
                  : 'Answer from the admin'
              }
            >
              {message.ackNote}
            </Part>
          )}
        </dl>
      ) : (
        <p className="text-sm text-ink-2">Only the admin and the writer can read this.</p>
      )}
      {message.photoUrl && (
        <img
          src={message.photoUrl}
          alt="Sent with the application"
          className="max-h-72 w-fit rounded-sm border border-rule"
        />
      )}
      {!message.ackAt && <p className="text-sm font-medium text-warning">Not answered yet</p>}
    </li>
  )
}

/** Applications and requests to the admin about one issue, newest first (D-028). */
export default function AdminMessages({ issue, now }) {
  const messages = (issue.escalations ?? []).filter(isForAdmin).reverse()
  if (messages.length === 0) return null
  return (
    <section aria-labelledby="admin-messages-heading">
      <h2 id="admin-messages-heading" className="label-caps mb-3">
        Messages to the admin
      </h2>
      <ul className="flex flex-col gap-3">
        {messages.map((message) => (
          <Message key={message.id} message={message} now={now} />
        ))}
      </ul>
    </section>
  )
}
