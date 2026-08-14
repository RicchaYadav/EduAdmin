import api from "./axios";

// Grouping API calls by entity keeps each page component simple - it just calls
// e.g. teacherApi.getAll() instead of writing axios.get(...) with the URL every time.

export const teacherApi = {
  getAll: () => api.get("/teachers"),
  create: (data) => api.post("/teachers", data),
  delete: (id) => api.delete(`/teachers/${id}`),
};

export const roomApi = {
  getAll: () => api.get("/rooms"),
  create: (data) => api.post("/rooms", data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

export const subjectApi = {
  getAll: () => api.get("/subjects"),
  create: (data) => api.post("/subjects", data),
};

export const classSectionApi = {
  getAll: () => api.get("/class-sections"),
  create: (data) => api.post("/class-sections", data),
  delete: (id) => api.delete(`/class-sections/${id}`),
};

export const studentApi = {
  getAll: () => api.get("/students"),
  create: (data) => api.post("/students", data),
  delete: (id) => api.delete(`/students/${id}`),
};

export const timetableApi = {
  getAll: () => api.get("/timetable"),
  create: (data) => api.post("/timetable", data),
  delete: (id) => api.delete(`/timetable/${id}`),
};

export const attendanceApi = {
  getAll: () => api.get("/attendance"),
  create: (data) => api.post("/attendance", data),
};

export const staffingApi = {
  getInsights: () => api.get("/staffing/insights"),
};
