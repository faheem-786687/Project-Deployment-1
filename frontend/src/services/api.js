import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',timeout:15000});
api.interceptors.request.use(c=>{const t=localStorage.getItem('aquaguard_token');if(t)c.headers.Authorization=`Bearer ${t}`;return c;});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401&&localStorage.getItem('aquaguard_token')){localStorage.removeItem('aquaguard_token');localStorage.removeItem('aquaguard_user');window.location.href='/login';}return Promise.reject(e);});
export const errorMessage=e=>e.response?.data?.message||e.message||'Something went wrong.';
export default api;
