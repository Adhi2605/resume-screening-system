import axiosClient from './axiosClient'

export const settingsApi = {
  getAiStatus: () => axiosClient.get('/settings/ai-status').then((r) => r.data.data),
}
