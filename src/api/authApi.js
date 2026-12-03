import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

export const authApi = {
  // POST /api/v1/auth/register/jobseeker -> ApiResponseRegistrationResponse
  registerJobseeker: async ({ fullName, email, password, phone }) => {
    const res = await apiClient.post('/api/v1/auth/register/jobseeker', {
      fullName,
      email,
      password,
      ...(phone ? { phone } : {}),
    });
    return unwrap(res);
  },

  // POST /api/v1/auth/register/employer -> ApiResponseRegistrationResponse
  registerEmployer: async ({ fullName, email, password, phone }) => {
    const res = await apiClient.post('/api/v1/auth/register/employer', {
      fullName,
      email,
      password,
      ...(phone ? { phone } : {}),
    });
    return unwrap(res);
  },

  // POST /api/v1/auth/verify-otp -> ApiResponseVoid
  verifyOtp: async ({ email, otp }) => {
    const res = await apiClient.post('/api/v1/auth/verify-otp', { email, otp });
    return res.data;
  },

  // POST /api/v1/auth/resend-otp -> ApiResponseVoid
  // purpose: "EMAIL_VERIFICATION" | "PASSWORD_RESET"
  resendOtp: async ({ email, purpose }) => {
    const res = await apiClient.post('/api/v1/auth/resend-otp', { email, purpose });
    return res.data;
  },

  // POST /api/v1/auth/login -> ApiResponseAuthTokenResponse
  login: async ({ email, password }) => {
    const res = await apiClient.post('/api/v1/auth/login', { email, password });
    return unwrap(res);
  },

  // POST /api/v1/auth/refresh -> ApiResponseAuthTokenResponse
  refresh: async (refreshToken) => {
    const res = await apiClient.post('/api/v1/auth/refresh', { refreshToken });
    return unwrap(res);
  },

  // POST /api/v1/auth/logout -> ApiResponseVoid
  logout: async ({ refreshToken, logoutAllDevices = false } = {}) => {
    const res = await apiClient.post('/api/v1/auth/logout', {
      ...(refreshToken ? { refreshToken } : {}),
      logoutAllDevices,
    });
    return res.data;
  },

  // POST /api/v1/auth/forgot-password -> ApiResponseVoid
  forgotPassword: async (email) => {
    const res = await apiClient.post('/api/v1/auth/forgot-password', { email });
    return res.data;
  },

  // POST /api/v1/auth/reset-password -> ApiResponseVoid
  resetPassword: async ({ email, otp, newPassword }) => {
    const res = await apiClient.post('/api/v1/auth/reset-password', {
      email,
      otp,
      newPassword,
    });
    return res.data;
  },

  // GET /api/v1/auth/me -> ApiResponseUserSummaryResponse
  getCurrentUser: async () => {
    const res = await apiClient.get('/api/v1/auth/me');
    return unwrap(res);
  },
};