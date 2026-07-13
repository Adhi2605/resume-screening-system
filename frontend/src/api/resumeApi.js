import axiosClient from './axiosClient'

export const resumeApi = {
  upload: (files, onProgress) => {
    const formData = new FormData()
    files.forEach((f) => formData.append('files', f))
    return axiosClient
      .post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => onProgress?.(Math.round((evt.loaded * 100) / evt.total)),
      })
      .then((r) => r.data.data)
  },
  search: (params) => axiosClient.get('/resumes', { params }).then((r) => r.data.data),
  getById: (id) => axiosClient.get(`/resumes/${id}`).then((r) => r.data.data),
  remove: (id) => axiosClient.delete(`/resumes/${id}`).then((r) => r.data),
  // The file endpoint requires the JWT header, so we fetch it as a blob
  // (a plain <a href> would hit the API without auth) and hand back an
  // object URL the caller can open in a new tab or an <iframe>.
  viewFile: (id) =>
    axiosClient
      .get(`/resumes/${id}/file`, { responseType: 'blob' })
      .then((r) => URL.createObjectURL(r.data)),
}
