import axios from 'axios';

// Physical device on same WiFi → host machine's LAN IP
const API = axios.create({ baseURL: 'http://172.16.100.113:5000/api', timeout: 10000 });

API.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const getTodos         = async ()         => (await API.get('/todos')).data;
export const getArchivedTodos = async ()         => (await API.get('/todos?archived=true')).data;
export const createTodo       = async (data)     => (await API.post('/todos', data)).data;
export const updateTodo       = async (id, data) => (await API.put(`/todos/${id}`, data)).data;
export const deleteTodo       = async (id)       => (await API.delete(`/todos/${id}`)).data;
