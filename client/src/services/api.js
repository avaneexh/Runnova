import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";
const TOKEN_KEY = "runnova-token";

export const tokenStorage = {
  get: () => window.localStorage.getItem(TOKEN_KEY),
  set: (token) => window.localStorage.setItem(TOKEN_KEY, token),
  clear: () => window.localStorage.removeItem(TOKEN_KEY)
};

const client = axios.create({
  baseURL: API_BASE
});

client.interceptors.request.use((config) => {
  const token = tokenStorage.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || "Something went wrong while calling the API.";
    return Promise.reject(new Error(message));
  }
);

export const api = {
  register: (payload) => client.post("/auth/register", payload),
  login: (payload) => client.post("/auth/login", payload),
  getMe: () => client.get("/auth/me"),
  getDashboard: () => client.get("/dashboard"),
  getActivities: (params = {}) => client.get("/activities", { params }),
  createActivity: (payload) => client.post("/activities", payload),
  updateActivity: (activityId, payload) => client.patch(`/activities/${activityId}`, payload),
  deleteActivity: (activityId) => client.delete(`/activities/${activityId}`),
  likeActivity: (activityId) => client.post(`/activities/${activityId}/like`),
  createGoal: (payload) => client.post("/goals", payload),
  updateGoal: (goalId, payload) => client.patch(`/goals/${goalId}`, payload),
  joinChallenge: (challengeId) => client.post(`/challenges/${challengeId}/join`),
  followUser: (userId) => client.post(`/users/${userId}/follow`),
  updateProfile: (payload) => client.put("/users/profile", payload)
};
