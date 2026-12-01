
import api from "./axiosConfig";

export const getMonthlyReport = async (month, year) =>
    (await api.get("/api/reports/monthly", {
        params: { month, year }
    })).data;

export const getYearlyReport = async (year) =>
    (await api.get("/api/reports/yearly", {
        params: { year }
    })).data;

export const getCategoryReport = async (startDate, endDate) =>
    (await api.get("/api/reports/categories", {
        params: { startDate, endDate }
    })).data;
