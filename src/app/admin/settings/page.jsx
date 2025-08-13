// src/app/admin/settings/page.jsx
"use client";

import { useState, useEffect } from "react";
import axiosInstance from "@/lib/axiosInstance";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Stack,
} from "@mui/material";
import { Toaster, toast } from "react-hot-toast";

export default function SystemSettingsPage() {
  const [settings, setSettings] = useState({
    defaultCheckInTime: "",
    defaultCheckOutTime: "",
    checkInLateToleranceMinutes: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Efek untuk mengambil data pengaturan saat halaman dimuat
  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get("/admin/system-settings");
        setSettings(response.data.data);
        setError("");
      } catch (err) {
        console.error("Gagal mengambil data pengaturan:", err);
        setError("Gagal memuat pengaturan sistem. Silakan coba lagi.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Handler untuk mengubah nilai form
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prevSettings) => ({
      ...prevSettings,
      [name]: value,
    }));
  };

  // Handler untuk menyimpan perubahan
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      // Pastikan tipe data sesuai (misal: tolerance harus angka)
      const payload = {
        ...settings,
        checkInLateToleranceMinutes: Number(
          settings.checkInLateToleranceMinutes
        ),
      };

      await axiosInstance.put("/admin/system-settings", payload);
      toast.success("Pengaturan sistem berhasil diperbarui!");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Gagal menyimpan pengaturan.";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Gagal menyimpan:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Toaster />
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Pengaturan Sistem
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Atur jadwal check-in, check-out, dan toleransi keterlambatan default
          untuk semua mahasiswa.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Jam Check-in Default"
                name="defaultCheckInTime"
                type="time" // Menggunakan input tipe waktu
                value={settings.defaultCheckInTime}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                inputProps={{ step: 1 }} // step 1 untuk menampilkan detik
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Jam Check-out Default"
                name="defaultCheckOutTime"
                type="time"
                value={settings.defaultCheckOutTime}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                inputProps={{ step: 1 }}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Toleransi Keterlambatan (menit)"
                name="checkInLateToleranceMinutes"
                type="number" // Menggunakan input tipe angka
                value={settings.checkInLateToleranceMinutes}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 4, display: "flex", justifyContent: "flex-end" }}>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : null
              }
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
}
