import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Alert } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { roomApi } from "../api/entities";

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [error, setError] = useState("");

  const loadRooms = () => {
    roomApi.getAll().then((res) => setRooms(res.data));
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await roomApi.create({ name, capacity: Number(capacity) || null });
    setName("");
    setCapacity("");
    loadRooms();
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await roomApi.delete(id);
      loadRooms();
    } catch (err) {
      // 409 here means the backend's GlobalExceptionHandler caught a foreign
      // key constraint - e.g. this room is still used in a timetable slot
      setError(err.response?.data || "Failed to delete room");
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Rooms</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, alignItems: "center" }}>
        <TextField label="Room Name" value={name} onChange={(e) => setName(e.target.value)} size="small" />
        <TextField label="Capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} size="small" type="number" />
        <Button variant="contained" onClick={handleAdd}>Add Room</Button>
      </Paper>

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Capacity</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rooms.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.id}</TableCell>
                <TableCell>{r.name}</TableCell>
                <TableCell>{r.capacity}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleDelete(r.id)} size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
