import api from "./api";

// Get sales forecast data
export async function getForecast() {
  const res = await api.get("/opportunities/forecast");
  return res.data;
}

export default {
  getForecast,
};
