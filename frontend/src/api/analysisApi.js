import axiosClient from './axiosClient'

export const analysisApi = {
  runOne: (resumeId, jobDescriptionId) =>
    axiosClient
      .post('/analysis/run', null, { params: { resumeId, jobDescriptionId } })
      .then((r) => r.data.data),
  runBatch: (jobDescriptionId, resumeIds) =>
    axiosClient
      .post('/analysis/run-batch', resumeIds, { params: { jobDescriptionId } })
      .then((r) => r.data.data),
  filter: (params) => axiosClient.get('/analysis', { params }).then((r) => r.data.data),
  getById: (id) => axiosClient.get(`/analysis/${id}`).then((r) => r.data.data),
  updateRecommendation: (id, recommendation) =>
    axiosClient
      .patch(`/analysis/${id}/recommendation`, null, { params: { recommendation } })
      .then((r) => r.data.data),
  downloadReportUrl: (analysisId) =>
    `${axiosClient.defaults.baseURL}/reports/analysis/${analysisId}`,
  // Reports require the JWT header, so a plain <a href> to downloadReportUrl
  // won't authenticate. This fetches the PDF as a blob and returns an
  // object URL suitable for a download link or window.open.
  downloadReportBlob: (analysisId) =>
    axiosClient
      .get(`/reports/analysis/${analysisId}`, { responseType: 'blob' })
      .then((r) => URL.createObjectURL(r.data)),
}
