import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const employerApi = {
  // ================= EMPLOYER PROFILE =================
  // GET /api/v1/employers/me
  getMyProfile: async () => {
    const res = await apiClient.get('/api/v1/employers/me');
    return unwrap(res);
  },

  // PUT /api/v1/employers/me
  upsertMyProfile: async (payload) => {
    const res = await apiClient.put('/api/v1/employers/me', payload);
    return unwrap(res);
  },

  // GET /api/v1/employers/{userId}
  getEmployerByUserId: async (userId) => {
    const res = await apiClient.get(`/api/v1/employers/${userId}`);
    return unwrap(res);
  },

  // ================= COMPANY MANAGEMENT =================
  // GET /api/v1/companies/my
  getMyCompanies: async () => {
    const res = await apiClient.get('/api/v1/companies/my');
    return unwrap(res) || [];
  },

  // POST /api/v1/companies
  createCompany: async (payload) => {
    const res = await apiClient.post('/api/v1/companies', payload);
    return unwrap(res);
  },

  // PUT /api/v1/companies/{companyId}
  updateCompany: async (companyId, payload) => {
    const res = await apiClient.put(`/api/v1/companies/${companyId}`, payload);
    return unwrap(res);
  },

  // PATCH /api/v1/companies/{companyId}/status
  updateCompanyStatus: async (companyId, active) => {
    const res = await apiClient.patch(`/api/v1/companies/${companyId}/status`, { active });
    return unwrap(res);
  },

  // GET /api/v1/companies/{companyId}
  getCompanyById: async (companyId) => {
    const res = await apiClient.get(`/api/v1/companies/${companyId}`);
    return unwrap(res);
  },

  // ================= JOB MANAGEMENT (EMPLOYER) =================
  // POST /api/v1/jobs
  createJob: async (payload) => {
    const res = await apiClient.post('/api/v1/jobs', payload);
    return unwrap(res);
  },

  // GET /api/v1/jobs/my
  getMyJobs: async ({ status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/jobs/my', {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // PUT /api/v1/jobs/{jobId}
  updateJob: async (jobId, payload) => {
    const res = await apiClient.put(`/api/v1/jobs/${jobId}`, payload);
    return unwrap(res);
  },

  // PATCH /api/v1/jobs/{jobId}/status
  updateJobStatus: async (jobId, status) => {
    const res = await apiClient.patch(`/api/v1/jobs/${jobId}/status`, { status });
    return unwrap(res);
  },

  // DELETE /api/v1/jobs/{jobId}
  deleteJob: async (jobId) => {
    const res = await apiClient.delete(`/api/v1/jobs/${jobId}`);
    return res.data;
  },

  // ================= APPLICATIONS (EMPLOYER) =================
  // GET /api/v1/applications/job/{jobId}
  getApplicationsForJob: async (jobId, { status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/applications/job/${jobId}`, {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/applications/job/{jobId}/stats
  getJobApplicationStats: async (jobId) => {
    const res = await apiClient.get(`/api/v1/applications/job/${jobId}/stats`);
    return unwrap(res);
  },

  // GET /api/v1/applications/company/{companyId}
  getApplicationsForCompany: async (companyId, { jobId, status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/applications/company/${companyId}`, {
      params: cleanParams({ jobId, status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/applications/{applicationId}
  getApplicationDetail: async (applicationId) => {
    const res = await apiClient.get(`/api/v1/applications/${applicationId}`);
    return unwrap(res);
  },

  // PATCH /api/v1/applications/{applicationId}/status
  updateApplicationStatus: async (applicationId, payload) => {
    const res = await apiClient.patch(`/api/v1/applications/${applicationId}/status`, payload);
    return unwrap(res);
  },

  // PATCH /api/v1/applications/{applicationId}/notes
  updateEmployerNotes: async (applicationId, employerNotes) => {
    const res = await apiClient.patch(`/api/v1/applications/${applicationId}/notes`, {
      employerNotes,
    });
    return unwrap(res);
  },

  // ================= INTERVIEWS (EMPLOYER) =================
  // POST /api/v1/interviews
  scheduleInterview: async (payload) => {
    const res = await apiClient.post('/api/v1/interviews', payload);
    return unwrap(res);
  },

  // GET /api/v1/interviews/employer
  getEmployerInterviews: async ({ companyId, status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/interviews/employer', {
      params: cleanParams({ companyId, status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/interviews/{interviewId}
  getInterviewById: async (interviewId) => {
    const res = await apiClient.get(`/api/v1/interviews/${interviewId}`);
    return unwrap(res);
  },

  // GET /api/v1/interviews/application/{applicationId}
  getInterviewsForApplication: async (applicationId) => {
    const res = await apiClient.get(`/api/v1/interviews/application/${applicationId}`);
    return unwrap(res) || [];
  },

  // PATCH /api/v1/interviews/{interviewId}/reschedule
  rescheduleInterview: async (interviewId, payload) => {
    const res = await apiClient.patch(`/api/v1/interviews/${interviewId}/reschedule`, payload);
    return unwrap(res);
  },

  // PATCH /api/v1/interviews/{interviewId}/feedback
  submitInterviewFeedback: async (interviewId, payload) => {
    const res = await apiClient.patch(`/api/v1/interviews/${interviewId}/feedback`, payload);
    return unwrap(res);
  },

  // PATCH /api/v1/interviews/{interviewId}/cancel
  cancelInterview: async (interviewId, reason) => {
    const res = await apiClient.patch(`/api/v1/interviews/${interviewId}/cancel`, { reason });
    return unwrap(res);
  },

  // ================= FUNNEL ANALYTICS & COMPANY DOCS =================
  // GET /api/v1/audit/reports/employer-funnel
  getHiringFunnel: async (companyId) => {
    const res = await apiClient.get('/api/v1/audit/reports/employer-funnel', {
      params: cleanParams({ companyId }),
    });
    return unwrap(res);
  },

  // POST /api/v1/documents/upload (for COMPANY_LOGO, COMPANY_COVER, COMPANY_LICENSE)
  uploadCompanyDocument: async ({ file, documentType, companyId, title, setAsPrimary = true }) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/api/v1/documents/upload', formData, {
      params: cleanParams({ documentType, companyId, title, setAsPrimary }),
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(res);
  },
  // PATCH /api/v1/interviews/{interviewId}/status -> UpdateInterviewStatusRequest
  updateInterviewStatus: async (interviewId, { status, meetingLink, venueAddress, notes }) => {
    const res = await apiClient.patch(`/api/v1/interviews/${interviewId}/status`, {
      status,
      ...(meetingLink ? { meetingLink } : {}),
      ...(venueAddress ? { venueAddress } : {}),
      ...(notes ? { notes } : {}),
    });
    return unwrap(res);
  },
};