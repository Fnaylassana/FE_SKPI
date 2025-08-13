"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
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
  Link as MuiLink,
  TextField,
  TablePagination,
  TableSortLabel,
} from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format } from "date-fns";
import Link from "next/link";

function EnhancedHistoryTableHead({ order, orderBy, onRequestSort }) {
  const headCells = [
    { id: "attendanceDate", label: "Tanggal" },
    { id: "checkinTime", label: "Check-in" },
    { id: "checkoutTime", label: "Check-out" },
    { id: "status", label: "Status" },
    { id: "late", label: "Keterangan" },
  ];

  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : "asc"}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === "desc" ? "sorted descending" : "sorted ascending"}
                </Box>
              ) : null}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

export default function StudentHistoryPage({ params }) {
  const studentId = params.id;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [studentProfile, setStudentProfile] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(Number(searchParams.get("page")) || 0);
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("size")) || 10
  );
  const [totalData, setTotalData] = useState(0);
  const [order, setOrder] = useState(searchParams.get("sortDir") || "desc");
  const [orderBy, setOrderBy] = useState(
    searchParams.get("sortBy") || "attendanceDate"
  );

  const [startDate, setStartDate] = useState(
    searchParams.get("startdate")
      ? new Date(searchParams.get("startdate"))
      : null
  );
  const [endDate, setEndDate] = useState(
    searchParams.get("enddate") ? new Date(searchParams.get("enddate")) : null
  );

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const apiParams = new URLSearchParams();
      apiParams.append("student_id", studentId);
      apiParams.append("page", page + 1);
      apiParams.append("size", rowsPerPage);
      apiParams.append("sortBy", orderBy);
      apiParams.append("sortDir", order);
      if (startDate)
        apiParams.append("startdate", format(startDate, "yyyy-MM-dd"));
      if (endDate) apiParams.append("enddate", format(endDate, "yyyy-MM-dd"));

      const response = await axiosInstance.get(
        `/admin/list_attendance_mahasiswa?${apiParams.toString()}`
      );

      const responseData = response.data.data;
      setStudentProfile({
        studentName: responseData.studentName,
        nim: responseData.nim,
        email: responseData.email,
      });
      setAttendanceData(responseData.attendanceData.data);
      setTotalData(responseData.attendanceData.totalData);
      setError("");
    } catch (err) {
      console.error("Gagal mengambil data riwayat:", err);
      setError("Gagal memuat data riwayat mahasiswa.");
    } finally {
      setIsLoading(false);
    }
  }, [studentId, startDate, endDate, page, rowsPerPage, order, orderBy]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (startDate) params.set("startdate", format(startDate, "yyyy-MM-dd"));
    if (endDate) params.set("enddate", format(endDate, "yyyy-MM-dd"));
    params.set("page", page);
    params.set("size", rowsPerPage);
    params.set("sortBy", orderBy);
    params.set("sortDir", order);
    router.replace(`${pathname}?${params.toString()}`);
  }, [startDate, endDate, page, rowsPerPage, order, orderBy, pathname, router]);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDateChange = () => {
    setPage(0);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Container maxWidth="lg">
      <MuiLink
        component={Link}
        href="/admin/mahasiswa"
        sx={{ mb: 2, display: "inline-block" }}
      >
        &larr;
      </MuiLink>

      {studentProfile && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            {studentProfile.studentName}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography>
                <strong>NIM:</strong> {studentProfile.nim}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography>
                <strong>Email:</strong> {studentProfile.email}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <DatePicker
                label="Dari Tanggal"
                value={startDate}
                onChange={(val) => {
                  setStartDate(val);
                  handleDateChange();
                }}
              />
            </Grid>
            <Grid item>
              <DatePicker
                label="Sampai Tanggal"
                value={endDate}
                onChange={(val) => {
                  setEndDate(val);
                  handleDateChange();
                }}
              />
            </Grid>
          </Grid>
        </LocalizationProvider>
      </Paper>

      <Typography variant="h5" gutterBottom>
        Riwayat Kehadiran
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <EnhancedHistoryTableHead
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />
          <TableBody>
            {attendanceData.length > 0 ? (
              attendanceData.map((row) => (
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
                  <TableCell>{row.status}</TableCell>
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
                <TableCell colSpan={5} align="center">
                  Tidak ada riwayat kehadiran yang ditemukan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={totalData}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Container>
  );
}
