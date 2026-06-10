import client from './client'

// ── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data) => client.post('/api/auth/super-admin/login', data),
  changePassword: (data) => client.put('/api/auth/change-password', data),
}

// ── Schools ─────────────────────────────────────────────────────────────────
export const schoolsApi = {
  list: (params) => client.get('/api/schools', { params }),
  stats: () => client.get('/api/schools/stats'),
  invite: (data) => client.post('/api/schools/invite', data),
  resendInvite: (schoolId) => client.post(`/api/schools/${schoolId}/resend-invite`),
  updateStatus: (schoolId, status) => client.patch(`/api/schools/${schoolId}/status`, { status }),
  updatePlan: (schoolId, planId) => client.patch(`/api/schools/${schoolId}/plan`, { planId }),
  getById: (schoolId) => client.get(`/api/schools/${schoolId}`),
  getAttendance: (schoolId, params) => client.get(`/api/schools/${schoolId}/attendance`, { params }),
  analytics: (params) => client.get('/api/schools/analytics', { params }),
}

// ── Plans ───────────────────────────────────────────────────────────────────
export const plansApi = {
  list: () => client.get('/api/plans'),
  create: (data) => client.post('/api/plans', data),
  update: (id, data) => client.put(`/api/plans/${id}`, data),
  deactivate: (id) => client.delete(`/api/plans/${id}`),
}

// ── Inquiries ────────────────────────────────────────────────────────────────
export const inquiriesApi = {
  list: (params) => client.get('/api/inquiries', { params }),
  getById: (id) => client.get(`/api/inquiries/${id}`),
  updateStatus: (id, data) => client.patch(`/api/inquiries/${id}/status`, data),
  delete: (id) => client.delete(`/api/inquiries/${id}`),
  submit: (data) => client.post('/api/inquiries', data),
}

// ── Audit ────────────────────────────────────────────────────────────────────
export const auditApi = {
  system: (params) => client.get('/api/audit/system', { params }),
  summary: () => client.get('/api/audit/summary'),
  byActor: (id) => client.get(`/api/audit/actor/${id}`),
  bySchool: (schoolId) => client.get(`/api/audit/school/${schoolId}`),
}

// ── App Version ──────────────────────────────────────────────────────────────
export const appVersionApi = {
  active: () => client.get('/api/app-version'),
  history: (params) => client.get('/api/app-version/history', { params }),
  create: (data) => client.post('/api/app-version', data),
  update: (id, data) => client.put(`/api/app-version/${id}`, data),
  activate: (id) => client.patch(`/api/app-version/${id}/activate`),
  delete: (id) => client.delete(`/api/app-version/${id}`),
}
