import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Snackbar, Alert } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { teacherApi } from "../api/entities";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subjects, setSubjects] = useState("");
  const [error, setError] = useState("");

  // Runs once when the page loads, to fetch existing data from the backend
  const loadTeachers = () => {
    teacherApi
      .getAll()
      .then((res) => setTeachers(res.data))
      .catch(() => setError("Could not load teachers - is the backend running?"));
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    try {
      await teacherApi.create({ name, email, subjectSpecializations: subjects });
      setName("");
      setEmail("");
      setSubjects("");
      loadTeachers(); // refresh the list to show the new one
    } catch (err) {
      setError("Failed to add teacher");
    }
  };

  const handleDelete = async (id) => {
    try {
      await teacherApi.delete(id);
      loadTeachers();
    } catch (err) {
      setError(err.response?.data || "Failed to delete teacher");
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Teachers</Typography>

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} size="small" />
        <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} size="small" />
        <TextField label="Subjects (comma separated)" value={subjects} onChange={(e) => setSubjects(e.target.value)} size="small" sx={{ minWidth: 220 }} />
        <Button variant="contained" onClick={handleAdd}>Add Teacher</Button>
      </Paper>

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Subjects</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {teachers.map((t) => (
              <TableRow key={t.id}>
                <TableCell>{t.id}</TableCell>
                <TableCell>{t.name}</TableCell>
                <TableCell>{t.email}</TableCell>
                <TableCell>{t.subjectSpecializations}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleDelete(t.id)} size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError("")}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </Box>
  );
}
