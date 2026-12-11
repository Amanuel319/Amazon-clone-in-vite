import axios from 'axios';

const instance = axios.create({
  // Set VITE_API_BASE_URL in .env.local after deploying the Firebase payment function.
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

export default instance;
