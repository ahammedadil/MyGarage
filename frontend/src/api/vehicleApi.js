import axiosClient from "./axiosClient";

export const addVehicle = async (payload) => {
  const { data } = await axiosClient.post("/vehicles", payload);
  return data;
};

export const getMyVehicles = async () => {
  const { data } = await axiosClient.get("/vehicles");
  return data;
};

export const updateVehicle = async (id, payload) => {
  const { data } = await axiosClient.put(`/vehicles/${id}`, payload);
  return data;
};

export const deleteVehicle = async (id) => {
  const { data } = await axiosClient.delete(`/vehicles/${id}`);
  return data;
};
