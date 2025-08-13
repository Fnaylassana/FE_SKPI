// src/components/AdminNavbar.jsx
"use client";

import { useAuth } from "@/contexts/AuthContext";
import {
  AppBar as MuiAppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Tooltip,
  IconButton,
  styled,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu"; // Ikon Hamburger
import LogoutIcon from "@mui/icons-material/LogoutOutlined";

const drawerWidth = 240;

// Buat komponen AppBar dengan style transisi
const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

// Terima prop 'open' dan 'handleDrawerToggle'
export default function AdminNavbar({ open, handleDrawerToggle }) {
  const { user, logout } = useAuth();

  return (
    <AppBar position="fixed" open={open}>
      <Toolbar>
        {/* Tombol Hamburger */}
        <IconButton
          edge="start"
          color="inherit"
          aria-label="open drawer"
          onClick={handleDrawerToggle}
          sx={{
            marginRight: "36px",
          }}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          Aplikasi Check In & Check Out
        </Typography>

        {user ? (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography sx={{ mr: 2 }}>
              Selamat datang, {user.name || "Admin"}
            </Typography>
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={logout}>
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Box>
        ) : (
          <Typography>Loading...</Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}
