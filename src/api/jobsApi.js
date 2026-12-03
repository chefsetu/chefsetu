import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

export const jobsApi = {
  // GET /api/v1/jobs -> ApiResponseJobPageResponse
  searchJobs: async (params = {}) => {
    // Strip empty/null/undefined query params so Spring receives clean filters
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== null && value !== undefined
      )
    );
    const res = await apiClient.get('/api/v1/jobs', { params: cleanParams });
    return unwrap(res);
  },

  // GET /api/v1/jobs/{jobId} -> ApiResponseJobResponse (also increments viewsCount)
  getJobById: async (jobId) => {
    const res = await apiClient.get(`/api/v1/jobs/${jobId}`);
    return unwrap(res);
  },

  // GET /api/v1/jobs/slug/{slug} -> ApiResponseJobResponse
  getJobBySlug: async (slug) => {
    const res = await apiClient.get(`/api/v1/jobs/slug/${slug}`);
    return unwrap(res);
  },

  // GET /api/v1/jobs/company/{companyId} -> ApiResponseJobPageResponse
  getCompanyJobs: async (companyId, { page = 0, size = 10 } = {}) => {
    const res = await apiClient.get(`/api/v1/jobs/company/${companyId}`, {
      params: { page, size },
    });
    return unwrap(res);
  },
};