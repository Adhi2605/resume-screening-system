// Minimal pub/sub bridge so pages that mutate server state (e.g. resume
// upload) can tell the Dashboard to refetch its stats without a global
// store. Uses the browser's native EventTarget — no extra dependency.
const bus = new EventTarget()

export const DASHBOARD_REFRESH_EVENT = 'dashboard:refresh'

export function emitDashboardRefresh() {
  bus.dispatchEvent(new Event(DASHBOARD_REFRESH_EVENT))
}

export function onDashboardRefresh(handler) {
  bus.addEventListener(DASHBOARD_REFRESH_EVENT, handler)
  return () => bus.removeEventListener(DASHBOARD_REFRESH_EVENT, handler)
}
