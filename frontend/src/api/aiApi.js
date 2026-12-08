import axiosClient from "./axiosClient";

export const askServiceAdvisor = async (payload) => {
  const { data } = await axiosClient.post("/ai/service-advisor", payload);
  return data;
};

export const getMaintenanceRecommendations = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.mileage) query.set("mileage", params.mileage);
  if (params.lastServiceDate)
    query.set("lastServiceDate", params.lastServiceDate);
  const qs = query.toString();
  const { data } = await axiosClient.get(
    `/ai/maintenance-recommendations${qs ? `?${qs}` : ""}`
  );
  return data;
};

export const askServiceChat = async (payload) => {
  const { data } = await axiosClient.post("/ai/chat", payload);
  return data;
};

export const askAdminAssistant = async (question) => {
  const { data } = await axiosClient.post("/ai/admin-assistant", { question });
  return data;
};
