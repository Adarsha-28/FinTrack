
import api from "./axiosConfig";

export const getSavingsGoals = async () =>
    (await api.get("/api/savings-goals")).data;

export const getSavingsGoal = async (id) =>
    (await api.get(`/api/savings-goals/${id}`)).data;

export const createSavingsGoal = async (data) =>
    (await api.post("/api/savings-goals", data)).data;

export const updateSavingsGoal = async (id, data) =>
    (await api.put(`/api/savings-goals/${id}`, data)).data;

export const deleteSavingsGoal = async (id) =>
    api.delete(`/api/savings-goals/${id}`);

export const addContribution = async (goalId, data) =>
    (await api.post(`/api/savings-goals/${goalId}/contributions`, data)).data;

export const getContributions = async (goalId) =>
    (await api.get(`/api/savings-goals/${goalId}/contributions`)).data;
