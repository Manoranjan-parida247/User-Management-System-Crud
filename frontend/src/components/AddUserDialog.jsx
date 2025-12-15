// src/components/AddUserDialog.jsx
import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
} from "@mui/material";
import axios from "axios";

const API_BASE = "http://localhost:3000/api"; // change if needed

export default function AddUserDialog({ open, onClose, onSaved }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    age: "",
    city: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const validate = () => {
    if (!form.fullName || form.fullName.trim().length < 3) {
      return "Full name must be at least 3 characters";
    }
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      return "Invalid email address";
    }
    if (!form.phone || !/^[0-9]{10,15}$/.test(form.phone)) {
      return "Phone must be 10-15 digits";
    }
    if (form.age === "" || Number.isNaN(Number(form.age)) || Number(form.age) < 0) {
      return "Age must be a positive number";
    }
    if (!form.city || form.city.trim().length < 1) {
      return "City is required";
    }
    return null;
  };

  const resetForm = () => {
    setForm({ fullName: "", email: "", phone: "", age: "", city: "" });
    setError("");
  };

  const handleClose = () => {
    if (loading) return;
    resetForm();
    onClose && onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErr = validate();
    if (clientErr) {
      setError(clientErr);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Prepare payload: convert age to number
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        age: Number(form.age),
        city: form.city.trim(),
      };

      const res = await axios.post(`${API_BASE}/users`, payload);
      const created = res.data?.data ?? res.data;
      onSaved && onSaved(created);
      resetForm();
      onClose && onClose();
    } catch (err) {
      console.error("Create failed:", err);
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors ? err.response.data.errors.join(", ") : null) ||
        err.message ||
        "Create failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Add User</DialogTitle>

      <DialogContent>
        {error && <Box sx={{ mb: 2 }}><Alert severity="error">{error}</Alert></Box>}

        <Box component="form" id="add-user-form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
          <TextField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
            fullWidth
          />
          <TextField
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            fullWidth
            type="email"
          />
          <TextField
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            required
            fullWidth
            inputProps={{ maxLength: 15 }}
            helperText="10-15 digits"
          />
          <TextField
            label="Age"
            name="age"
            value={form.age}
            onChange={handleChange}
            required
            fullWidth
            type="number"
            inputProps={{ min: 0 }}
          />
          <TextField
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
            required
            fullWidth
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={loading}>Cancel</Button>
        <Button type="submit" form="add-user-form" variant="contained" disabled={loading}>
          {loading ? "Saving..." : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
