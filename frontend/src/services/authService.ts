import api from "./api";

export const login = async (credentials: any) => {
  const response = await api.post("/auth/login", credentials);
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const getDemoStatus = async (): Promise<{ enabled: boolean; roles: string[] }> => {
  const response = await api.get("/auth/demo-status");
  return response.data;
};

export const demoLogin = async (role: "admin" | "barista" | "customer") => {
  const response = await api.post("/auth/demo-login", { role });
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const signup = async (userData: any) => {
  const response = await api.post("/auth/signup", userData);
  return response.data;
};

export const getGoogleAuthUrl = async () => {
  const response = await api.get("/auth/google/url");
  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  if (!user || !token) return null;
  try {
    return JSON.parse(user);
  } catch (e) {
    return null;
  }
};

export const getProfile = async () => {
  const response = await api.get("/auth/profile");
  if (response.data) {
    localStorage.setItem("user", JSON.stringify(response.data));
  }
  return response.data;
};

export const updateProfile = async (profileData: any) => {
  const response = await api.put("/auth/profile", profileData);
  if (response.data.user) {
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const uploadImage = async (formData: FormData) => {
  const response = await api.post("/auth/upload", formData);
  return response.data;
};

export const changePassword = async (passwordData: any) => {
  const response = await api.post("/auth/change-password", passwordData);
  return response.data;
};

export const requestEmailOTP = async (email: string) => {
  const response = await api.post("/auth/request-email-otp", { email });
  return response.data;
};

export const verifyEmailOTP = async (email: string, otp: string) => {
  const response = await api.post("/auth/verify-email-otp", { email, otp });
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const verifyResetOTP = async (email: string, otp: string) => {
  const response = await api.post("/auth/verify-reset-otp", { email, otp });
  return response.data;
};

export const resetPassword = async (passwordData: any) => {
  const response = await api.post("/auth/reset-password", passwordData);
  return response.data;
};

export const verifyLogin2FA = async (data: { token: string, preAuthToken: string }) => {
  const response = await api.post("/auth/2fa/verify-login", data);
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const setup2FA = async () => {
  const response = await api.get("/auth/2fa/setup");
  return response.data;
};

export const verifyAndEnable2FA = async (data: { secret: string, token: string }) => {
  const response = await api.post("/auth/2fa/verify", data);
  return response.data;
};

export const disable2FA = async (password: string) => {
  const response = await api.post("/auth/2fa/disable", { password });
  return response.data;
};
