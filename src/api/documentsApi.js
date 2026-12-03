import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const documentsApi = {
  // POST /api/v1/documents/upload (multipart/form-data)
  // documentType: 'RESUME' | 'CERTIFICATE' | 'PROFILE_PHOTO' | 'COMPANY_LOGO' | 'COMPANY_COVER' | 'COMPANY_LICENSE' | 'OTHER'
  uploadDocument: async ({
    file,
    documentType = 'RESUME',
    companyId,
    title,
    setAsPrimary = true,
  }) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.post('/api/v1/documents/upload', formData, {
      params: cleanParams({ documentType, companyId, title, setAsPrimary }),
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(res);
  },

  // GET /api/v1/documents/my
  getMyDocuments: async ({ documentType, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/documents/my', {
      params: cleanParams({ documentType, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/documents/{documentId}
  getDocumentById: async (documentId) => {
    const res = await apiClient.get(`/api/v1/documents/${documentId}`);
    return unwrap(res);
  },

  // GET /api/v1/documents/{documentId}/download-url
  getDownloadUrl: async (documentId) => {
    const res = await apiClient.get(`/api/v1/documents/${documentId}/download-url`);
    return unwrap(res);
  },

  // PATCH /api/v1/documents/{documentId}/primary
  markAsPrimary: async (documentId) => {
    const res = await apiClient.patch(`/api/v1/documents/${documentId}/primary`);
    return unwrap(res);
  },

  // DELETE /api/v1/documents/{documentId}
  deleteDocument: async (documentId) => {
    const res = await apiClient.delete(`/api/v1/documents/${documentId}`);
    return res.data;
  },

  // GET /api/v1/documents/user/{userId} (Candidate documents for Employer/Admin)
  getCandidateDocuments: async (userId, { page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/documents/user/${userId}`, {
      params: { page, size },
    });
    return unwrap(res);
  },
};