"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";

import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Toaster, toast } from "react-hot-toast";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
import PersonOffIcon from "@mui/icons-material/PersonOff";

const SummaryCard = ({ title, value, icon, color = "primary.main" }) => (
  <Paper
    sx={{
      p: 2,
      display: "flex",
      alignItems: "center",
      height: 140,
      width: 550,
    }}
  >
    <Box sx={{ color, mr: 2 }}>{icon}</Box>
    <Box>
      <Typography color="text.secondary" gutterBottom variant="h6">
        {title}
      </Typography>
      <Typography component="p" variant="h4">
        {value}
      </Typography>
    </Box>
  </Paper>
);

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummaryData = async () => {
      try {
        const response = await axiosInstance.get("/admin/resume_checkin");
        setSummary(response.data.data);
      } catch (err) {
        console.error("Gagal mengambil data ringkasan:", err);
        setError("Tidak dapat memuat data ringkasan. Silakan coba lagi nanti.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummaryData();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("jwt_token");

    if (!token) {
      console.error("Tidak ada token, koneksi WebSocket tidak dibuat.");
      toast.error("Gagal memulai sesi real-time. Silakan login kembali.");
      return;
    }

    const wsUrl = `ws://localhost:8080/ws/notifications?token=${token}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("Koneksi WebSocket berhasil dibuka dan terautentikasi.");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "NEW_CHECKIN") {
          const studentName = data.payload.name || "Seorang mahasiswa";
          toast.success(`${studentName} baru saja melakukan check-in!`);

          setSummary((prev) =>
            prev
              ? {
                  ...prev,
                  totalCheckin: prev.totalCheckin + 1,
                  totalBelumCheckin: prev.totalBelumCheckin - 1,
                }
              : prev
          );
        }
      } catch (e) {
        console.error("Gagal mem-parsing pesan WebSocket:", e);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket Error:", error);
      toast.error("Koneksi real-time terputus atau token tidak valid.");
    };

    ws.onclose = () => {
      console.log("Koneksi WebSocket ditutup.");
    };

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" disableGutters>
      <Toaster position="top-right" />
      <Typography variant="h4" gutterBottom>
        Ringkasan Kehadiran Hari Ini
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {summary && (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} lg={3}>
            <SummaryCard
              title="Total Mahasiswa"
              value={summary.totalMahasiswa}
              icon={<PeopleAltIcon sx={{ fontSize: 60 }} />}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <SummaryCard
              title="Sudah Check-in"
              value={summary.totalCheckin}
              icon={<FactCheckIcon sx={{ fontSize: 60 }} />}
              color="success.main"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <SummaryCard
              title="Belum Check-in"
              value={summary.totalBelumCheckin}
              icon={<PersonOffIcon sx={{ fontSize: 60 }} />}
              color="warning.main"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <SummaryCard
              title="Telat Check-in"
              value={summary.totalTelatCheckin}
              icon={<AccessTimeFilledIcon sx={{ fontSize: 60 }} />}
              color="error.main"
            />
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
