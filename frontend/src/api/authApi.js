import axiosClient from './axiosClient'

export const authApi = {
  register: (fullName, email, password, confirmPassword) =>
    axiosClient.post('/auth/register', { fullName, email, password, confirmPassword }).then((r) => r.data.data),
  login: (email, password) =>
    axiosClient.post('/auth/login', { email, password }).then((r) => r.data.data),
  getProfile: () => axiosClient.get('/auth/me').then((r) => r.data.data),
  updateProfile: (fullName) =>
    axiosClient.put('/auth/profile', { fullName }).then((r) => r.data.data),
  changePassword: (currentPassword, newPassword) =>
    axiosClient.put('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data),
}
