import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

export const userProfileApi = {
  // GET /api/v1/users/me -> ApiResponseUserProfileResponse
  getMyProfile: async () => {
    const res = await apiClient.get('/api/v1/users/me');
    return unwrap(res);
  },

  // PUT /api/v1/users/me -> UpsertUserProfileRequest
  upsertMyProfile: async (payload) => {
    const res = await apiClient.put('/api/v1/users/me', payload);
    return unwrap(res);
  },

  // GET /api/v1/users/{userId} -> ApiResponseUserProfileResponse
  getUserProfileById: async (userId) => {
    const res = await apiClient.get(`/api/v1/users/${userId}`);
    return unwrap(res);
  },
};