import React,{createContext,useContext,useEffect,useState}from'react';import api from'../services/api';
const C=createContext(null);export const useAuth=()=>useContext(C);
export function AuthProvider({children}){const[user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('aquaguard_user'));}catch{return null;}});
const[loading,setLoading]=useState(true);
useEffect(()=>{if(localStorage.getItem('aquaguard_token'))api.get('/auth/me').then(r=>{setUser(r.data.user);localStorage.setItem('aquaguard_user',JSON.stringify(r.data.user));}).catch(()=>{}).finally(()=>setLoading(false));else setLoading(false);},[]);
const save=data=>{localStorage.setItem('aquaguard_token',data.token);localStorage.setItem('aquaguard_user',JSON.stringify(data.user));setUser(data.user);};
const login=async credentials=>save((await api.post('/auth/login',credentials)).data);
const register=async details=>save((await api.post('/auth/register',details)).data);
const logout=()=>{localStorage.removeItem('aquaguard_token');localStorage.removeItem('aquaguard_user');setUser(null);};
return <C.Provider value={{user,loading,login,register,logout,setUser}}>{children}</C.Provider>;}
