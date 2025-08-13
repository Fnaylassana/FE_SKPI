// src/components/AttendanceModal.jsx
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  CircularProgress,
} from "@mui/material";

export default function AttendanceModal({ open, onClose, onSubmit, type }) {
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const title =
    type === "checkin" ? "Konfirmasi Check-in" : "Konfirmasi Check-out";
  const label =
    type === "checkin"
      ? "Rencana kegiatan hari ini..."
      : "Laporan kegiatan yang telah dilakukan...";

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSubmit(notes);
    setIsSubmitting(false);
    setNotes(""); // Reset notes
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          id="notes"
          label={label}
          type="text"
          fullWidth
          variant="outlined"
          multiline
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? <CircularProgress size={24} /> : "Kirim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
