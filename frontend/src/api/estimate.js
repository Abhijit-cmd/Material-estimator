import axios from "axios";
const API = "http://localhost:8000";

export const getEstimate = (area) =>
  axios.post(`${API}/estimate`, { area: parseFloat(area) }).then(r => r.data);

export const createProject = (data) =>
  axios.post(`${API}/projects`, data).then(r => r.data);

export const getProjects = () =>
  axios.get(`${API}/projects`).then(r => r.data);

export const uploadBlueprint = (projectId, file) => {
  const form = new FormData();
  form.append("file", file);
  return axios.post(`${API}/projects/${projectId}/blueprint`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then(r => r.data);
};

export const aiEstimate = (projectId) =>
  axios.post(`${API}/projects/${projectId}/ai-estimate`).then(r => r.data);
