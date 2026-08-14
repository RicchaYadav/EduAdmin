import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, MenuItem, Alert, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { classSectionApi, roomApi } from "../api/entities";

export default function ClassSectionsPage() {
  const [classSections, setClassSections] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");

  const loadClassSections = () => {
    classSectionApi.getAll().then((res) => setClassSections(res.data));
  };

  useEffect(() => {
    loadClassSections();
    roomApi.getAll().then((res) => setRooms(res.data));
  }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    setError("");
    try {
      await classSectionApi.create({
        name,
        // homeRoom is optional - a class section can exist without a fixed room yet
        homeRoom: roomId ? { id: roomId } : null,
      });
      setName("");
      setRoomId("");
      loadClassSections();
    } catch (err) {
      // 409 here covers both duplicate names and any other validation issue
      // the backend flags
      setError(err.response?.data || "Failed to add class section");
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await classSectionApi.delete(id);
      loadClassSections();
    } catch (err) {
      // 409 here means this section is still linked to students or timetable
      // slots (caught by the backend's GlobalExceptionHandler)
      setError(err.response?.data || "Failed to delete class section");
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Class Sections</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <TextField
          label="Section Name (e.g. 8-A, 9-C)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          size="small"
        />
        <TextField
          label="Home Room (optional)"
          select
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          size="small"
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">None</MenuItem>
          {rooms.map((r) => (
            <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={handleAdd}>Add Class Section</Button>
      </Paper>

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Section Name</TableCell>
              <TableCell>Home Room</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {classSections.map((cs) => (
              <TableRow key={cs.id}>
                <TableCell>{cs.id}</TableCell>
                <TableCell>{cs.name}</TableCell>
                <TableCell>{cs.homeRoom?.name || "-"}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleDelete(cs.id)}>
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
