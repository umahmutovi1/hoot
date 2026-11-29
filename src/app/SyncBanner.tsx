import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { WarningIcon } from '@/components/icons'
import { useAuth } from '@/features/auth/auth-context'
import { useOnline } from '@/features/owl/api'
import { syncQueueFor } from './sync'

/**
 * Stays under the header while it is true (board GlobalnaStanja): offline, or changes the server
 * rejected for good (parked in the queue) with "Pokušaj ponovo". Replaces the one-off error toast:
 * nothing is lost, the changes wait on the phone.
 */
export function SyncBanner() {
  const { t } = useTranslation()
  const userId = useAuth().session?.user.id
  const online = useOnline()
  const [failed, setFailed] = useState(0)
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    if (!userId) return
    const queue = syncQueueFor(userId)
    const check = () => void queue.failedCount().then(setFailed)
    check()
    return queue.subscribe(check)
  }, [userId])

  if (!online)
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-[20px] bg-warning-soft px-4 py-3.5 text-sm leading-[1.4] font-semibold text-warning-ink"
      >
        <WarningIcon size={20} className="mt-px shrink-0" />
        <span>{t('offline.banner')}</span>
      </div>
    )
  if (failed === 0 || !userId) return null
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-[20px] bg-danger-soft px-4 py-3.5 text-sm leading-[1.4] font-semibold text-danger"
    >
      <span className="flex items-start gap-3">
        <WarningIcon size={20} className="mt-px shrink-0" />
        <span>{t('offline.syncFailed')}</span>
      </span>
      <button
        type="button"
        disabled={retrying}
        onClick={() => {
          setRetrying(true)
          void syncQueueFor(userId)
            .retryFailed()
            .finally(() => setRetrying(false))
        }}
        className="h-11 self-start rounded-full bg-raised px-4 text-sm font-semibold text-ink disabled:opacity-60"
      >
        {t('progress.statistics.retry')}
      </button>
    </div>
  )
}
