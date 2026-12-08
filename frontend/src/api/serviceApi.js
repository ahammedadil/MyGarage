import axiosClient from "./axiosClient";

export const getServices = async (includeAll = false) => {
  const { data } = await axiosClient.get(
    includeAll ? "/services?all=true" : "/services"
  );
  return data;
};

export const createService = async (payload) => {
  const { data } = await axiosClient.post("/services", payload);
  return data;
};

export const updateService = async (id, payload) => {
  const { data } = await axiosClient.patch(`/services/${id}`, payload);
  return data;
};

export const deleteService = async (id) => {
  const { data } = await axiosClient.delete(`/services/${id}`);
  return data;
};
