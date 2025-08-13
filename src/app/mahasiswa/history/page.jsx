// src/app/mahasiswa/history/page.jsx
"use client";

import { useState, useEffect, useMemo } from "react";
import axiosInstance from "@/lib/axiosInstance";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";

export default function MahasiswaHistoryPage() {
  const [allAttendance, setAllAttendance] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // State untuk kontrol tabel
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axiosInstance.get("/mahasiswa/profile");
        // Urutkan data dari yang terbaru
        const sortedData = response.data.data.attendanceData.sort(
          (a, b) => new Date(b.attendanceDate) - new Date(a.attendanceDate)
        );
        setAllAttendance(sortedData);
      } catch (err) {
        setError("Gagal memuat riwayat kehadiran.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Filter data di sisi klien
  const filteredAttendance = useMemo(() => {
    if (!startDate && !endDate) return allAttendance;
    return allAttendance.filter((item) => {
      const itemDate = new Date(item.attendanceDate);
      const start = startDate ? startOfDay(startDate) : new Date("1970-01-01");
      const end = endDate ? endOfDay(endDate) : new Date("2999-12-31");
      return isWithinInterval(itemDate, { start, end });
    });
  }, [allAttendance, startDate, endDate]);

  const paginatedAttendance = filteredAttendance.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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
      <Typography variant="h4" gutterBottom>
        Riwayat Kehadiran Saya
      </Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <DatePicker
                label="Dari Tanggal"
                value={startDate}
                onChange={setStartDate}
              />
            </Grid>
            <Grid item>
              <DatePicker
                label="Sampai Tanggal"
                value={endDate}
                onChange={setEndDate}
              />
            </Grid>
          </Grid>
        </LocalizationProvider>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tanggal</TableCell>
              <TableCell>Check-in</TableCell>
              <TableCell>Check-out</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAttendance.length > 0 ? (
              paginatedAttendance.map((row) => (
                <TableRow key={row.attendanceId}>
                  <TableCell>
                    {format(new Date(row.attendanceDate), "dd MMM yyyy")}
                  </TableCell>
                  <TableCell>
                    {row.checkinTime
                      ? format(new Date(row.checkinTime), "HH:mm:ss")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {row.checkoutTime
                      ? format(new Date(row.checkoutTime), "HH:mm:ss")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      color={row.late ? "error" : "inherit"}
                    >
                      {row.late ? "Terlambat" : "Tepat Waktu"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  Tidak ada data.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredAttendance.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Container>
  );
}
