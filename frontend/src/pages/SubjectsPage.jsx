import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody } from "@mui/material";
import { subjectApi } from "../api/entities";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");

  const loadSubjects = () => {
    subjectApi.getAll().then((res) => setSubjects(res.data));
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await subjectApi.create({ name });
    setName("");
    loadSubjects();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Subjects</Typography>

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, alignItems: "center" }}>
        <TextField label="Subject Name" value={name} onChange={(e) => setName(e.target.value)} size="small" />
        <Button variant="contained" onClick={handleAdd}>Add Subject</Button>
      </Paper>

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subjects.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.id}</TableCell>
                <TableCell>{s.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
