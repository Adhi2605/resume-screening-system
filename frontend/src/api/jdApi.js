import axiosClient from './axiosClient'

export const jdApi = {
  create: (payload) => axiosClient.post('/job-descriptions', payload).then((r) => r.data.data),
  update: (id, payload) => axiosClient.put(`/job-descriptions/${id}`, payload).then((r) => r.data.data),
  getAll: () => axiosClient.get('/job-descriptions').then((r) => r.data.data),
  search: (params) => axiosClient.get('/job-descriptions/search', { params }).then((r) => r.data.data),
  getById: (id) => axiosClient.get(`/job-descriptions/${id}`).then((r) => r.data.data),
  remove: (id) => axiosClient.delete(`/job-descriptions/${id}`).then((r) => r.data),
}
