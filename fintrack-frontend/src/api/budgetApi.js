
import api from "./axiosConfig";

export const getBudgets = async (params = {}) =>
    (await api.get("/api/budgets", { params })).data;

export const getBudget = async (id) =>
    (await api.get(`/api/budgets/${id}`)).data;

export const createBudget = async (data) =>
    (await api.post("/api/budgets", data)).data;

export const updateBudget = async (id, data) =>
    (await api.put(`/api/budgets/${id}`, data)).data;

export const deleteBudget = async (id) =>
    api.delete(`/api/budgets/${id}`);
