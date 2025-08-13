// src/app/admin/mahasiswa/page.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  TextField,
  Toolbar,
  Typography,
  IconButton,
  CircularProgress,
  Alert,
} from "@mui/material";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import HistoryIcon from "@mui/icons-material/History";
import { useDebounce } from "use-debounce";
import { Toaster, toast } from "react-hot-toast";
import { visuallyHidden } from "@mui/utils";

import MahasiswaFormModal from "@/components/MahasiswaFormModal";
import ConfirmationDialog from "@/components/ConfirmationDialog";

function EnhancedTableHead(props) {
  const { order, orderBy, onRequestSort } = props;
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  const headCells = [
    { id: "studentName", label: "Nama Mahasiswa" },
    { id: "nim", label: "NIM" },
    { id: "email", label: "Email" },
  ];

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
        <TableCell align="right">Aksi</TableCell>
      </TableRow>
    </TableHead>
  );
}

export default function KelolaMahasiswaPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [data, setData] = useState([]);
  const [totalData, setTotalData] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingStudentId, setDeletingStudentId] = useState(null);

  const [page, setPage] = useState(Number(searchParams.get("page")) || 0);
  const [rowsPerPage, setRowsPerPage] = useState(
    Number(searchParams.get("pageSize")) || 10
  );
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );

  const [order, setOrder] = useState(searchParams.get("sortDir") || "asc");
  const [orderBy, setOrderBy] = useState(
    searchParams.get("sortBy") || "studentName"
  );

  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("pageSize", rowsPerPage);

      params.append("sortBy", orderBy);
      params.append("sortDir", order);

      if (debouncedSearchTerm) {
        params.append("student_name", debouncedSearchTerm);
      }

      const response = await axiosInstance.get(
        `/admin/list_all_mahasiswa?${params.toString()}`
      );
      setData(response.data.data.data);
      setTotalData(response.data.data.totalData);
      setError("");
    } catch (err) {
      console.error("Gagal mengambil data mahasiswa:", err);
      setError("Gagal memuat data. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage, debouncedSearchTerm, order, orderBy]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("pageSize", rowsPerPage);
    params.set("sortBy", orderBy);
    params.set("sortDir", order);
    if (searchTerm) {
      params.set("search", searchTerm);
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [page, rowsPerPage, searchTerm, pathname, router, order, orderBy]);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0); // Kembali ke halaman pertama setiap kali mencari
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleOpenConfirmDialog = (studentId) => {
    setDeletingStudentId(studentId);
    setIsConfirmOpen(true);
  };

  const handleDeleteStudent = async () => {
    if (!deletingStudentId) return;

    try {
      await axiosInstance.delete(`/admin/mahasiswa/${deletingStudentId}`);
      toast.success("Mahasiswa berhasil dihapus!");
      setIsConfirmOpen(false);
      setDeletingStudentId(null);
      fetchData(); // Muat ulang data
    } catch (err) {
      toast.error("Gagal menghapus mahasiswa.");
      console.error("Gagal menghapus:", err);
    }
  };

  const handleModalSubmit = () => {
    setIsModalOpen(false);
    fetchData(); // Muat ulang data setelah add/edit
  };

  return (
    <Paper sx={{ width: "100%", mb: 2 }}>
      <Toaster />
      <ConfirmationDialog
        open={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteStudent}
        title="Konfirmasi Hapus"
        message="Apakah Anda yakin ingin menghapus data mahasiswa ini? Tindakan ini tidak dapat dibatalkan."
      />
      <MahasiswaFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitSuccess={handleModalSubmit}
        studentData={editingStudent}
      />
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flex: "1 1 100%" }}>
          Kelola Mahasiswa
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddModal}
        >
          Tambah Mahasiswa
        </Button>
      </Toolbar>
      <Box sx={{ p: 2 }}>
        <TextField
          fullWidth
          label="Cari berdasarkan nama mahasiswa..."
          variant="outlined"
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer>
        <Table>
          <EnhancedTableHead
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  Tidak ada data ditemukan.
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={row.studentId}>
                  <TableCell>{row.studentName}</TableCell>
                  <TableCell>{row.nim}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={Link}
                      href={`/admin/mahasiswa/${row.studentId}/history`}
                      aria-label="lihat riwayat"
                    >
                      <HistoryIcon />
                    </IconButton>
                    <IconButton onClick={() => handleOpenEditModal(row)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleOpenConfirmDialog(row.studentId)}
                    >
                      <DeleteIcon color="error" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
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
    </Paper>
  );
}
