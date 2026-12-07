import axiosClient from "./axiosClient";

export const createBooking = async (payload) => {
  const { data } = await axiosClient.post("/bookings", payload);
  return data;
};

export const getBookings = async () => {
  const { data } = await axiosClient.get("/bookings");
  return data;
};

export const getBookingById = async (id) => {
  const { data } = await axiosClient.get(`/bookings/${id}`);
  return data;
};

export const getMyAssignedBookings = async () => {
  const { data } = await axiosClient.get("/bookings/my-assigned");
  return data;
};

export const assignMechanic = async (bookingId, mechanicId) => {
  const { data } = await axiosClient.patch(`/bookings/${bookingId}/assign`, {
    mechanicId,
  });
  return data;
};

export const updateBookingStatus = async (bookingId, status) => {
  const { data } = await axiosClient.patch(`/bookings/${bookingId}/status`, {
    status,
  });
  return data;
};

export const cancelMyBooking = async (bookingId) => {
  const { data } = await axiosClient.patch(`/bookings/${bookingId}/cancel`);
  return data;
};

export const notifyCustomer = async (bookingId, message) => {
  const { data } = await axiosClient.post(`/bookings/${bookingId}/notify`, {
    message,
  });
  return data;
};
