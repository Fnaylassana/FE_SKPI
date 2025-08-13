// src/contexts/AuthContext.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const role = localStorage.getItem("user_role");

    if (token && role) {
      const profileUrl =
        role === "admin" ? "/admin/profile" : "/mahasiswa/profile";

      axiosInstance
        .get(profileUrl)
        .then((response) => {
          const userData =
            role === "admin" ? response.data.data : response.data;
          setUser({ ...userData, role });
        })
        .catch(() => {
          localStorage.removeItem("jwt_token");
          localStorage.removeItem("user_role");
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  // Fungsi Login untuk Admin
  const adminLogin = async (email, password) => {
    const response = await axiosInstance.post("/admin/login", {
      email,
      password,
    });
    const { token, role, ...userData } = response.data.data;
    localStorage.setItem("jwt_token", token);
    localStorage.setItem("user_role", role); // Simpan role
    setUser({ ...userData, role });
    router.push("/admin/dashboard");
  };

  // Fungsi Login untuk Mahasiswa
  const mahasiswaLogin = async (email, password) => {
    const response = await axiosInstance.post("/mahasiswa/login", {
      email,
      password,
    });
    const { token, role, ...userData } = response.data.data;
    localStorage.setItem("jwt_token", token);
    localStorage.setItem("user_role", role);
    setUser({ ...userData, role });
    router.push("/mahasiswa/home");
  };

  // Fungsi Logout (tetap sama, tapi lebih bersih)
  const logout = () => {
    const role = localStorage.getItem("user_role");
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("user_role");
    setUser(null);
    // Arahkan ke halaman login yang sesuai
    const loginPath = role === "admin" ? "/admin/login" : "/";
    router.push(loginPath);
  };

  const value = { user, isLoading, adminLogin, mahasiswaLogin, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  return context;
};
