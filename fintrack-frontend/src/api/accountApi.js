
import api from "./axiosConfig";

export const getAccounts = async () =>
    (await api.get("/api/accounts")).data;

export const getAccount = async (id) =>
    (await api.get(`/api/accounts/${id}`)).data;

export const createAccount = async (data) =>
    (await api.post("/api/accounts", data)).data;

export const updateAccount = async (id, data) =>
    (await api.put(`/api/accounts/${id}`, data)).data;

export const deleteAccount = async (id) =>
    api.delete(`/api/accounts/${id}`);
