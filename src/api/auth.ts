import axios from "axios";

const API = axios.create({
  baseURL: "https://booking-bus-system-production.up.railway.app",
  withCredentials: true,
});

export default API;