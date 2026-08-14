import api from "./axios";

export const documentApi = {
  getAll: () => api.get("/documents"),
  upload: (formData) =>
    api.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  approve: (id) => api.put(`/documents/${id}/approve`),
  reject: (id) => api.put(`/documents/${id}/reject`),
  delete: (id) => api.delete(`/documents/${id}`),
};
