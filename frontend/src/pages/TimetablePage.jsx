import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, MenuItem, IconButton, Alert } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { timetableApi, teacherApi, roomApi, subjectApi, classSectionApi } from "../api/entities";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

export default function TimetablePage() {
  const [slots, setSlots] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classSections, setClassSections] = useState([]);

  const [day, setDay] = useState("MONDAY");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [teacherId, setTeacherId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classSectionId, setClassSectionId] = useState("");

  // conflictMessage holds the 409 error text from the backend, shown as a red banner
  const [conflictMessage, setConflictMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadSlots = () => {
    timetableApi.getAll().then((res) => setSlots(res.data));
  };

  useEffect(() => {
    loadSlots();
    teacherApi.getAll().then((res) => setTeachers(res.data));
    roomApi.getAll().then((res) => setRooms(res.data));
    subjectApi.getAll().then((res) => setSubjects(res.data));
    classSectionApi.getAll().then((res) => setClassSections(res.data));
  }, []);

  const handleAdd = async () => {
    setConflictMessage("");
    setSuccessMessage("");

    if (!teacherId || !roomId || !subjectId || !classSectionId) {
      setConflictMessage("Please fill in all fields");
      return;
    }

    try {
      await timetableApi.create({
        dayOfWeek: day,
        startTime: startTime + ":00",
        endTime: endTime + ":00",
        teacher: { id: teacherId },
        room: { id: roomId },
        subject: { id: subjectId },
        classSection: { id: classSectionId },
      });
      setSuccessMessage("Slot added successfully - no conflicts!");
      loadSlots();
    } catch (err) {
      // This is the key moment: the backend's 409 Conflict response (with a
      // human-readable message like "Anita Sharma is already teaching...")
      // gets shown directly to the user instead of a generic error.
      if (err.response?.status === 409) {
        setConflictMessage(err.response.data);
      } else {
        setConflictMessage("Failed to add slot - check the backend is running");
      }
    }
  };

  const handleDelete = async (id) => {
    await timetableApi.delete(id);
    loadSlots();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Timetable</Typography>

      <Paper sx={{ p: 2, mb: 2, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField label="Day" select value={day} onChange={(e) => setDay(e.target.value)} size="small" sx={{ minWidth: 130 }}>
          {DAYS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField label="Start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} size="small" />
        <TextField label="End" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} size="small" />
        <TextField label="Teacher" select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} size="small" sx={{ minWidth: 140 }}>
          {teachers.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
        </TextField>
        <TextField label="Room" select value={roomId} onChange={(e) => setRoomId(e.target.value)} size="small" sx={{ minWidth: 120 }}>
          {rooms.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
        </TextField>
        <TextField label="Subject" select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} size="small" sx={{ minWidth: 140 }}>
          {subjects.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
        </TextField>
        <TextField label="Class" select value={classSectionId} onChange={(e) => setClassSectionId(e.target.value)} size="small" sx={{ minWidth: 120 }}>
          {classSections.map((cs) => <MenuItem key={cs.id} value={cs.id}>{cs.name}</MenuItem>)}
        </TextField>
        <Button variant="contained" onClick={handleAdd}>Add Slot</Button>
      </Paper>

      {conflictMessage && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setConflictMessage("")}>{conflictMessage}</Alert>}
      {successMessage && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage("")}>{successMessage}</Alert>}

      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Day</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Teacher</TableCell>
              <TableCell>Room</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Class</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {slots.map((slot) => (
              <TableRow key={slot.id}>
                <TableCell>{slot.dayOfWeek}</TableCell>
                <TableCell>{slot.startTime} - {slot.endTime}</TableCell>
                <TableCell>{slot.teacher?.name}</TableCell>
                <TableCell>{slot.room?.name}</TableCell>
                <TableCell>{slot.subject?.name}</TableCell>
                <TableCell>{slot.classSection?.name}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleDelete(slot.id)} size="small">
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
