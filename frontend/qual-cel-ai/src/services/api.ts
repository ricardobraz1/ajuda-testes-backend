import axios from "axios";

export const backApi = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});
