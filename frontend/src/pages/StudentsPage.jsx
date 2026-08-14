import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, MenuItem } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { studentApi, classSectionApi } from "../api/entities";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [classSections, setClassSections] = useState([]);
  const [name, setName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [classSectionId, setClassSectionId] = useState("");

  const loadStudents = () => {
    studentApi.getAll().then((res) => setStudents(res.data));
  };

  useEffect(() => {
    loadStudents();
    classSectionApi.getAll().then((res) => setClassSections(res.data));
  }, []);

  const handleAdd = async () => {
    if (!name.trim() || !classSectionId) return;
    await studentApi.create({
      name,
      rollNumber,
      classSection: { id: classSectionId },
    });
    setName("");
    setRollNumber("");
    loadStudents();
  };

  const handleDelete = async (id) => {
    await studentApi.delete(id);
    loadStudents();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Students</Typography>

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} size="small" />
        <TextField label="Roll Number" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} size="small" />
        <TextField
          label="Class Section"
          select
          value={classSectionId}
          onChange={(e) => setClassSectionId(e.target.value)}
          size="small"
          sx={{ minWidth: 160 }}
        >
          {classSections.map((cs) => (
            <MenuItem key={cs.id} value={cs.id}>{cs.name}</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={handleAdd}>Add Student</Button>
      </Paper>

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Roll No.</TableCell>
              <TableCell>Class Section</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.id}</TableCell>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.rollNumber}</TableCell>
                <TableCell>{s.classSection?.name}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleDelete(s.id)} size="small">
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
