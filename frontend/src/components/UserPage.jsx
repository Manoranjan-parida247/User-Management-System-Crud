// src/pages/UserPage.jsx
import React, { useEffect, useState } from 'react';
import {
  Box, Button, IconButton, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination,
  TableRow, Typography, CircularProgress
} from "@mui/material";
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from "axios";
import EditUserDialog from "../components/EditUserDialog";
import AddUserDialog from "../components/AddUserDialog";

const API_BASE = "http://localhost:3000/api"; // change if needed

const UserPage = () => {
  const [users, setUsers] = useState([]);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [page, setPage] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // dialog states
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [addOpen, setAddOpen] = useState(false);

  const getAllUsers = async (apiPage = 1, limit = rowsPerPage) => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE}/users`, { params: { page: apiPage, limit } });
      const data = res.data?.data ?? [];
      const pagination = res.data?.pagination ?? res.data?.meta ?? null;
      const total = pagination?.totalUsers ?? pagination?.total ?? data.length;
      const currentPage = pagination?.currentPage ?? apiPage;

      setUsers(data);
      setTotalUsers(total);
      setPage(Math.max(0, currentPage - 1));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Failed to fetch users");
      setUsers([]);
      setTotalUsers(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllUsers(page + 1, rowsPerPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setSelectedUser(null);
  };

  const handleSaved = (updatedUser) => {
    // refetch current page after a save
    getAllUsers(page + 1, rowsPerPage);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return;
    try {
      await axios.delete(`${API_BASE}/users/${id}`);
      getAllUsers(page + 1, rowsPerPage);
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  // Add user handlers
  const openAdd = () => setAddOpen(true);
  const closeAdd = () => setAddOpen(false);
  const handleAdded = (createdUser) => {
    // refetch page 1 (or keep current) — here we refetch current page
    getAllUsers(page + 1, rowsPerPage);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", m: 2 }}>
        <Typography variant='h4' color='primary'>User Management System</Typography>
        
      </Box>
      <Box sx={{display:"flex", justifyContent:"flex-end"}}>
          <Button variant='contained' onClick={openAdd}>Add User</Button>
        </Box>

      <Box>
        <TableContainer component={Paper}>
          <Table aria-label='user table'>
            <TableHead>
              <TableRow>
                <TableCell><strong>Name</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell><strong>Phone</strong></TableCell>
                <TableCell><strong>Age</strong></TableCell>
                <TableCell><strong>City</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center"><CircularProgress /></TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6} align="center"><Typography color="error">{error}</Typography></TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">No users found.</TableCell>
                </TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell>{u.fullName ?? u.name ?? "—"}</TableCell>
                    <TableCell>{u.email ?? "—"}</TableCell>
                    <TableCell>{u.phone ?? "—"}</TableCell>
                    <TableCell>{u.age ?? "—"}</TableCell>
                    <TableCell>{u.city ?? u.address?.city ?? "—"}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <IconButton aria-label='edit' size='medium' onClick={() => openEdit(u)}>
                          <EditOutlinedIcon fontSize='inherit' />
                        </IconButton>
                        <IconButton aria-label='delete' size='medium' onClick={() => handleDelete(u._id)}>
                          <DeleteIcon fontSize='inherit' />
                        </IconButton>
                      </Stack>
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
          count={totalUsers}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Box>

      <EditUserDialog open={editOpen} onClose={closeEdit} user={selectedUser} onSaved={handleSaved} />
      <AddUserDialog open={addOpen} onClose={closeAdd} onSaved={handleAdded} />
    </Box>
  );
};

export default UserPage;
