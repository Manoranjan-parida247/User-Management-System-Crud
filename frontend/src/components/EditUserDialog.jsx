// src/components/EditUserDialog.jsx
import React, { useEffect, useState } from "react";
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

const API_BASE = "http://localhost:3000/api"; // change if your backend base url differs

export default function EditUserDialog({ open, onClose, user, onSaved }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    age: "",
    city: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Populate form when `user` prop changes (open)
  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName ?? user.name ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
        age: user.age ?? "",
        city: user.city ?? (user.address?.city ?? ""),
      });
      setError("");
    } else {
      // reset when no user
      setForm({ fullName: "", email: "", phone: "", age: "", city: "" });
      setError("");
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  // Simple front-end checks (can be expanded)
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?._id) return;

    const clientValidationError = validate();
    if (clientValidationError) {
      setError(clientValidationError);
      return;
    }

    // Compute diff to send only changed fields (optional but nice)
    const updates = {};
    if ((form.fullName ?? "") !== (user.fullName ?? user.name ?? "")) updates.fullName = form.fullName.trim();
    if ((form.email ?? "") !== (user.email ?? "")) updates.email = form.email.trim();
    if ((form.phone ?? "") !== (user.phone ?? "")) updates.phone = form.phone.trim();
    const ageVal = form.age === "" ? undefined : Number(form.age);
    if (ageVal !== undefined && ageVal !== (user.age ?? undefined)) updates.age = ageVal;
    if ((form.city ?? "") !== (user.city ?? user.address?.city ?? "")) updates.city = form.city.trim();

    if (Object.keys(updates).length === 0) {
      setError("No changes to save");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await axios.patch(`${API_BASE}/users/${user._id}`, updates);
      const updated = res.data?.data ?? res.data;
      onSaved && onSaved(updated);
      onClose && onClose();
    } catch (err) {
      console.error("Edit failed:", err);
      // friendly message
      const msg = err.response?.data?.message
        || (err.response?.data?.errors ? err.response.data.errors.join(", ") : null)
        || err.message
        || "Update failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit User</DialogTitle>

      <DialogContent>
        {error && <Box sx={{ mb: 2 }}><Alert severity="error">{error}</Alert></Box>}

        <Box component="form" id="edit-user-form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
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
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button type="submit" form="edit-user-form" variant="contained" disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
