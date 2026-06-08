export const feeAPI = {
  getAllFees: () => api.get("/fees"),
  createFee: (data) => api.post("/fees", data),
  updateFee: (id, data) => api.put(`/fees/${id}`, data),
  deleteFee: (id) => api.delete(`/fees/${id}`),
};

export const placementAPI = {
  getAllPlacements: () => api.get("/placements"),
  createPlacement: (data) => api.post("/placements", data),
  updatePlacement: (id, data) => api.put(`/placements/${id}`, data),
  deletePlacement: (id) => api.delete(`/placements/${id}`),
};

export const studentAPI = {
  getAllStudents: () => api.get("/students"),
  getStudentById: (id) => api.get(`/students/${id}`),
  createStudent: (data) => api.post("/students", data),
  updateStudent: (id, data) => api.put(`/students/${id}`, data),
  deleteStudent: (id) => api.delete(`/students/${id}`),
};

export const teacherAPI = {
  getAllTeachers: () => api.get("/teachers"),
  getTeacherById: (id) => api.get(`/teachers/${id}`),
  createTeacher: (data) => api.post("/teachers", data),
  updateTeacher: (id, data) => api.put(`/teachers/${id}`, data),
  deleteTeacher: (id) => api.delete(`/teachers/${id}`),
};

export const adminAPI = {
  getDashboardStats: () => api.get("/admin/dashboard-stats"),
  getPendingApprovals: () => api.get("/admin/pending-approvals"),
  approveUser: (id) => api.put(`/admin/approve/${id}`),
  rejectUser: (id, data) => api.put(`/admin/reject/${id}`, data),
};

export const noticeAPI = {
  getAllNotices: () => api.get("/notices"),
  createNotice: (data) => api.post("/notices", data),
  updateNotice: (id, data) => api.put(`/notices/${id}`, data),
  deleteNotice: (id) => api.delete(`/notices/${id}`),
};