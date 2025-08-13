"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Box, CircularProgress, CssBaseline } from "@mui/material";
import AdminNavbar from "@/components/AdminNavbar";
import AdminSidebar from "@/components/AdminSidebar";

const drawerWidth = 100;

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  const [open, setOpen] = useState(false);
  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  useEffect(() => {
    if (isLoading) return;
    if (!user && pathname !== "/admin/login") {
      router.replace("/admin/login");
    }
    if (user && pathname === "/admin/login") {
      router.replace("/admin/dashboard");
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

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (user) {
    return (
      <Box sx={{ display: "flex" }}>
        <CssBaseline />

        <AdminNavbar
          open={open}
          handleDrawerToggle={handleDrawerToggle}
          drawerWidth={drawerWidth}
        />

        <AdminSidebar open={open} />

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

  return null;
}
