"use client";

import { useState, useEffect } from "react";
import axiosInstance from "@/lib/axiosInstance";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Grid,
  Container,
} from "@mui/material";
import { format } from "date-fns";
import { toast, Toaster } from "react-hot-toast";
import AttendanceModal from "@/components/AttendanceModal";

export default function MahasiswaHomePage() {
  const [profile, setProfile] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState("loading");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get("/mahasiswa/profile");
      setProfile(response.data.data);

      const todayString = format(new Date(), "yyyy-MM-dd");
      const todaysAttendance = response.data.data.attendanceData.find(
        (att) => att.attendanceDate === todayString
      );

      if (!todaysAttendance) {
        setAttendanceStatus("can_checkin");
      } else if (
        todaysAttendance.checkinTime &&
        !todaysAttendance.checkoutTime
      ) {
        setAttendanceStatus("can_checkout");
      } else {
        setAttendanceStatus("done");
      }
      setIsLoading(false);
    } catch (err) {
      setError("Gagal memuat data profil.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleCheckin = async (notes) => {
    try {
      const response = await axiosInstance.post("/mahasiswa/checkin", {
        notesCheckin: notes,
      });

      if (response.data.statusCode == 201) {
        toast.success(response.data.status);
      } else {
        toast.error(response.data.status || response.data.message);
      }

      fetchProfile();
    } catch (err) {
      toast.error("Check-in Gagal:", err.response?.data);
      console.error("Check-in Gagal:", err.response?.data);
    }
  };

  const handleCheckout = async (notes) => {
    try {
      const response = await axiosInstance.post("/mahasiswa/checkout", {
        notesCheckout: notes,
      });

      if (response.data.statusCode == 201) {
        toast.success(response.data.status);
      } else {
        toast.error(response.data.status || response.data.message);
      }

      fetchProfile();
    } catch (err) {
      toast.error("Check-out Gagal:", err.response?.data);
      console.error("Check-out Gagal:", err.response?.data);
    }
  };

  const renderActionButton = () => {
    switch (attendanceStatus) {
      case "can_checkin":
        return (
          <Button
            variant="contained"
            size="large"
            onClick={() => setIsModalOpen(true)}
          >
            Check-in Sekarang
          </Button>
        );
      case "can_checkout":
        return (
          <Button
            variant="contained"
            color="secondary"
            size="large"
            onClick={() => setIsModalOpen(true)}
          >
            Check-out Sekarang
          </Button>
        );
      case "done":
        return (
          <Typography>
            Kehadiran hari ini sudah selesai. Terima kasih!
          </Typography>
        );
      default:
        return <CircularProgress size={24} />;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container>
      <Toaster />
      <AttendanceModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={
          attendanceStatus === "can_checkin" ? handleCheckin : handleCheckout
        }
        type={attendanceStatus === "can_checkin" ? "checkin" : "checkout"}
      />

      {profile && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Profil Mahasiswa
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12}>
              <Typography>
                <strong>Nama:</strong> {profile.studentName}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography>
                <strong>NIM:</strong> {profile.nim}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Card>
        <CardContent sx={{ textAlign: "center", p: 4 }}>
          <Typography variant="h6" gutterBottom>
            Status Kehadiran Hari Ini
          </Typography>
          <Typography variant="h5" color="primary.main" gutterBottom>
            {format(new Date(), "eeee, dd MMMM yyyy")}
          </Typography>
          <Box sx={{ mt: 3 }}>{renderActionButton()}</Box>
        </CardContent>
      </Card>
    </Container>
  );
}
