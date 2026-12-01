
import api from "./axiosConfig";

export const getTransactions = async (params = {}) =>
    (await api.get("/api/transactions", { params })).data;

export const getTransaction = async (id) =>
    (await api.get(`/api/transactions/${id}`)).data;

export const createTransaction = async (data) =>
    (await api.post("/api/transactions", data)).data;

export const updateTransaction = async (id, data) =>
    (await api.put(`/api/transactions/${id}`, data)).data;

export const deleteTransaction = async (id) =>
    api.delete(`/api/transactions/${id}`);
