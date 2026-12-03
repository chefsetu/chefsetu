import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    )
  );

export const jobseekerApi = {
  // ================= JOB APPLICATIONS (CANDIDATE) =================
  // POST /api/v1/applications -> ApplyJobRequest
  applyToJob: async ({
    jobId,
    resumeDocumentId,
    coverNote,
    expectedSalaryMonthly,
    noticePeriodDays,
    willingToRelocate,
  }) => {
    const res = await apiClient.post('/api/v1/applications', {
      jobId,
      ...(resumeDocumentId ? { resumeDocumentId } : {}),
      ...(coverNote ? { coverNote } : {}),
      ...(expectedSalaryMonthly !== '' && expectedSalaryMonthly != null
        ? { expectedSalaryMonthly: Number(expectedSalaryMonthly) }
        : {}),
      ...(noticePeriodDays !== '' && noticePeriodDays != null
        ? { noticePeriodDays: Number(noticePeriodDays) }
        : {}),
      ...(typeof willingToRelocate === 'boolean' ? { willingToRelocate } : {}),
    });
    return unwrap(res);
  },

  // GET /api/v1/applications/my
  getMyApplications: async ({ status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/applications/my', {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // GET /api/v1/applications/my/{applicationId}
  getMyApplicationById: async (applicationId) => {
    const res = await apiClient.get(`/api/v1/applications/my/${applicationId}`);
    return unwrap(res);
  },

  // PATCH /api/v1/applications/{applicationId}/withdraw
  withdrawApplication: async (applicationId, reason) => {
    const res = await apiClient.patch(`/api/v1/applications/${applicationId}/withdraw`, {
      ...(reason ? { reason } : {}),
    });
    return unwrap(res);
  },

  // ================= JOBSEEKER PROFILE =================
  // GET /api/v1/jobseekers/me
  getMyProfile: async () => {
    const res = await apiClient.get('/api/v1/jobseekers/me');
    return unwrap(res);
  },

  // PUT /api/v1/jobseekers/me -> UpsertJobseekerProfileRequest
  upsertMyProfile: async (payload) => {
    const res = await apiClient.put('/api/v1/jobseekers/me', payload);
    return unwrap(res);
  },

  // Skills CRUD
  addSkill: async (payload) => {
    const res = await apiClient.post('/api/v1/jobseekers/me/skills', payload);
    return unwrap(res);
  },
  updateSkill: async (skillId, payload) => {
    const res = await apiClient.put(`/api/v1/jobseekers/me/skills/${skillId}`, payload);
    return unwrap(res);
  },
  deleteSkill: async (skillId) => {
    const res = await apiClient.delete(`/api/v1/jobseekers/me/skills/${skillId}`);
    return res.data;
  },

  // Experiences CRUD
  addExperience: async (payload) => {
    const res = await apiClient.post('/api/v1/jobseekers/me/experiences', payload);
    return unwrap(res);
  },
  updateExperience: async (experienceId, payload) => {
    const res = await apiClient.put(`/api/v1/jobseekers/me/experiences/${experienceId}`, payload);
    return unwrap(res);
  },
  deleteExperience: async (experienceId) => {
    const res = await apiClient.delete(`/api/v1/jobseekers/me/experiences/${experienceId}`);
    return res.data;
  },

  // Educations CRUD
  addEducation: async (payload) => {
    const res = await apiClient.post('/api/v1/jobseekers/me/educations', payload);
    return unwrap(res);
  },
  updateEducation: async (educationId, payload) => {
    const res = await apiClient.put(`/api/v1/jobseekers/me/educations/${educationId}`, payload);
    return unwrap(res);
  },
  deleteEducation: async (educationId) => {
    const res = await apiClient.delete(`/api/v1/jobseekers/me/educations/${educationId}`);
    return res.data;
  },

  // ================= CANDIDATE INTERVIEWS =================
  // GET /api/v1/interviews/my
  getMyInterviews: async ({ status, page = 0, size = 10 } = {}) => {
    const res = await apiClient.get('/api/v1/interviews/my', {
      params: cleanParams({ status, page, size }),
    });
    return unwrap(res);
  },

  // PATCH /api/v1/interviews/{interviewId}/respond
  respondToInterview: async (interviewId, { confirmed, note }) => {
    const res = await apiClient.patch(`/api/v1/interviews/${interviewId}/respond`, {
      confirmed: Boolean(confirmed),
      ...(note ? { note } : {}),
    });
    return unwrap(res);
  },

  // ================= EMPLOYER / ADMIN CANDIDATE SEARCH =================
  // GET /api/v1/jobseekers/search
  searchCandidates: async ({
    keyword,
    city,
    category,
    minExperience,
    maxExperience,
    availabilityStatus,
    page = 0,
    size = 10,
  } = {}) => {
    const res = await apiClient.get('/api/v1/jobseekers/search', {
      params: cleanParams({
        keyword,
        city,
        category,
        minExperience,
        maxExperience,
        availabilityStatus,
        page,
        size,
      }),
    });
    return unwrap(res);
  },

  // GET /api/v1/jobseekers/{userId}
  getCandidateByUserId: async (userId) => {
    const res = await apiClient.get(`/api/v1/jobseekers/${userId}`);
    return unwrap(res);
  },
};