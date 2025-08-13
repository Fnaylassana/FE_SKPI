// src/components/MahasiswaFormModal.jsx
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Alert,
} from "@mui/material";
import axiosInstance from "@/lib/axiosInstance";
import { toast } from "react-hot-toast";

export default function MahasiswaFormModal({
  open,
  onClose,
  onSubmitSuccess,
  studentData,
}) {
  const [formData, setFormData] = useState({
    studentName: "",
    nim: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = Boolean(studentData);

  useEffect(() => {
    if (isEditMode) {
      setFormData({
        studentName: studentData.studentName || "",
        nim: studentData.nim || "",
        email: studentData.email || "",
        password: "", // Password tidak diisi ulang saat edit
      });
    } else {
      // Reset form saat mode tambah
      setFormData({ studentName: "", nim: "", email: "", password: "" });
    }
  }, [studentData, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      if (isEditMode) {
        // Hapus password dari payload jika tidak diisi
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        await axiosInstance.put(
          `/admin/edit-mahasiswa/${studentData.studentId}`,
          payload
        );
        toast.success("Data mahasiswa berhasil diperbarui!");
      } else {
        await axiosInstance.post("/admin/add-mahasiswa", formData);
        toast.success("Mahasiswa baru berhasil ditambahkan!");
      }
      onSubmitSuccess(); // Panggil fungsi callback dari parent
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Terjadi kesalahan.";
      setError(errorMessage);
      console.error("Submit Gagal:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isEditMode ? "Edit Mahasiswa" : "Tambah Mahasiswa Baru"}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              name="studentName"
              label="Nama Lengkap"
              value={formData.studentName}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="nim"
              label="NIM (Nomor Induk Mahasiswa)"
              value={formData.nim}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              name="password"
              label={`Password ${
                isEditMode ? "(Kosongkan jika tidak ingin diubah)" : ""
              }`}
              type="password"
              value={formData.password}
              onChange={handleChange}
              required={!isEditMode} // Wajib diisi hanya saat mode tambah
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Batal</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
