import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Backend base URL
});
// https://inspiration-academy-010-1.onrender.com
// http://localhost:5000
export default api;
