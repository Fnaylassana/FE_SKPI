"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Box,
  CircularProgress,
  CssBaseline,
  Drawer,
  Paper,
} from "@mui/material";
import MahasiswaNavbar from "@/components/MahasiswaNavbar";
import MahasiswaSidebar from "@/components/MahasiswaSidebar";

const drawerWidth = 240;

export default function MahasiswaLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  const [open, setOpen] = useState(false);
  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      if (pathname !== "/mahasiswa/login") {
        router.replace("/mahasiswa/login");
      }
      return;
    }

    if (user.role !== "MAHASISWA") {
      router.replace("/mahasiswa/login");
      return;
    }

    if (user.role === "MAHASISWA" && pathname === "/mahasiswa/login") {
      router.replace("/mahasiswa/home");
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (pathname === "/mahasiswa/login") {
    return <>{children}</>;
  }

  if (user && user.role === "MAHASISWA") {
    return (
      <Box sx={{ display: "flex" }}>
        <CssBaseline />

        <MahasiswaNavbar
          open={open}
          handleDrawerToggle={handleDrawerToggle}
          drawerWidth={drawerWidth}
        />

        <MahasiswaSidebar open={open} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: "background.default",
            p: 3,
            width: `calc(100% - ${drawerWidth}px)`,
            mt: "64px",
          }}
        >
          {children}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <CircularProgress />
    </Box>
  );
}
