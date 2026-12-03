import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const sharedExtrasApi = {
  // ================= COMPANY DIRECTORY & SLUG =================

  // GET /api/v1/companies -> Public active hospitality companies
  searchCompanies: async ({
    keyword,
    city,
    hospitalityType,
    page = 0,
    size = 10,
  } = {}) => {
    const res = await apiClient.get('/api/v1/companies', {
      params: cleanParams({
        keyword,
        city,
        hospitalityType,
        page,
        size,
      }),
    });

    return unwrap(res);
  },

  // GET /api/v1/companies/slug/{slug} -> ApiResponseCompanyResponse
  getCompanyBySlug: async (slug) => {
    const res = await apiClient.get(`/api/v1/companies/slug/${slug}`);
    return unwrap(res);
  },

  // PATCH /api/v1/companies/{companyId}/verify -> ApiResponseCompanyResponse
  verifyCompanyDirect: async (
    companyId,
    { verificationStatus, verificationNotes }
  ) => {
    const res = await apiClient.patch(
      `/api/v1/companies/${companyId}/verify`,
      {
        verificationStatus,
        ...(verificationNotes ? { verificationNotes } : {}),
      }
    );

    return unwrap(res);
  },

  // ================= JOB FEATURED DIRECT =================

  // PATCH /api/v1/jobs/{jobId}/featured -> ApiResponseJobResponse
  updateJobFeaturedDirect: async (jobId, featured) => {
    const res = await apiClient.patch(`/api/v1/jobs/${jobId}/featured`, {
      featured: Boolean(featured),
    });

    return unwrap(res);
  },

  // ================= S3 PRESIGNED UPLOAD & COMPANY DOCS =================

  // POST /api/v1/documents/presigned-upload -> ApiResponsePresignedUploadResponse
  createPresignedUpload: async (payload) => {
    const res = await apiClient.post(
      '/api/v1/documents/presigned-upload',
      payload
    );

    return unwrap(res);
  },

  // POST /api/v1/documents/{documentId}/confirm -> ApiResponseDocumentResponse
  confirmPresignedUpload: async (documentId) => {
    const res = await apiClient.post(
      `/api/v1/documents/${documentId}/confirm`
    );

    return unwrap(res);
  },

  // GET /api/v1/documents/company/{companyId} -> ApiResponseDocumentPageResponse
  getCompanyDocuments: async (companyId, { page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(
      `/api/v1/documents/company/${companyId}`,
      {
        params: { page, size },
      }
    );

    return unwrap(res);
  },

  // ================= DIRECT EMAIL, NOTIFICATION & AUDIT LOGS =================

  // POST /api/v1/emails/send -> ApiResponseEmailLogResponse
  sendDirectEmail: async (payload) => {
    const res = await apiClient.post('/api/v1/emails/send', payload);
    return unwrap(res);
  },

  // POST /api/v1/notifications/send -> ApiResponseNotificationResponse
  sendDirectNotification: async (payload) => {
    const res = await apiClient.post('/api/v1/notifications/send', payload);
    return unwrap(res);
  },

  // GET /api/v1/audit/logs/my -> ApiResponseAuditLogPageResponse
  getMyAuditLogs: async ({ page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/audit/logs/my', {
      params: { page, size },
    });

    return unwrap(res);
  },

  // PATCH /api/v1/auth/admin/users/{userId}/status -> ApiResponseUserSummaryResponse
  updateAuthUserStatusDirect: async (userId, active) => {
    const res = await apiClient.patch(
      `/api/v1/auth/admin/users/${userId}/status`,
      {
        active: Boolean(active),
      }
    );

    return unwrap(res);
  },
};