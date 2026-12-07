import axiosClient from "./axiosClient";

export const getMyProfile = async () => {
  const { data } = await axiosClient.get("/users/me");
  return data;
};

export const createStaff = async (payload) => {
  const { data } = await axiosClient.post("/users/staff", payload);
  return data;
};

export const getAllStaff = async () => {
  const { data } = await axiosClient.get("/users/staff");
  return data;
};

export const updateStaffStatus = async (id, isActive) => {
  const { data } = await axiosClient.patch(`/users/staff/${id}/status`, {
    isActive,
  });
  return data;
};
