"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Container,
  Box,
  Typography,
  Button,
  Stack,
  CircularProgress,
  Paper,
} from "@mui/material";

export default function HomePage() {
  const router = useRouter();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      router.replace("/admin/dashboard");
    } else {
      setStatus("showOptions");
    }
  }, [router]);

  if (status === "loading") {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Memeriksa sesi Anda...</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "grey.50",
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={3}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: 4,
            borderRadius: 2,
          }}
        >
          <Typography component="h1" variant="h4" gutterBottom>
            Selamat Datang!
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center">
            Silakan pilih peran Anda untuk melanjutkan.
          </Typography>
          <Box sx={{ mt: 4, width: "100%" }}>
            <Stack spacing={2}>
              <Button
                component={Link}
                href="/admin/login"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
              >
                Login Sebagai Admin
              </Button>
              <Button
                component={Link}
                href="/mahasiswa/login"
                variant="contained"
                size="large"
                fullWidth
                sx={{ bgcolor: "teal", "&:hover": { bgcolor: "darkcyan" } }}
              >
                Login Sebagai Mahasiswa
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
