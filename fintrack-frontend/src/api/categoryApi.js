
import api from "./axiosConfig";

export const getCategories = async () =>
    (await api.get("/api/categories")).data;

export const getCategory = async (id) =>
    (await api.get(`/api/categories/${id}`)).data;

export const getCategoriesByType = async (type) =>
    (await api.get(`/api/categories/type/${type}`)).data;

export const createCategory = async (data) =>
    (await api.post("/api/categories", data)).data;

export const updateCategory = async (id, data) =>
    (await api.put(`/api/categories/${id}`, data)).data;

export const deleteCategory = async (id) =>
    api.delete(`/api/categories/${id}`);
