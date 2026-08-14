import { useEffect, useState } from "react";
import { Box, Typography, Grid, Paper, Alert, Stack } from "@mui/material";
import { teacherApi, roomApi, studentApi, timetableApi, classSectionApi, staffingApi } from "../api/entities";

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p: 3, textAlign: "center" }}>
      <Typography variant="h3" color="primary">{value}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Paper>
  );
}

export default function DashboardPage() {
  const [counts, setCounts] = useState({ teachers: 0, rooms: 0, students: 0, slots: 0 });
  const [classSectionCount, setClassSectionCount] = useState(0);
  const [classSectionsWithoutSlots, setClassSectionsWithoutSlots] = useState([]);
  const [staffingInsights, setStaffingInsights] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      teacherApi.getAll(),
      roomApi.getAll(),
      studentApi.getAll(),
      timetableApi.getAll(),
      classSectionApi.getAll(),
    ]).then(([teachersRes, roomsRes, studentsRes, slotsRes, classSectionsRes]) => {
      setCounts({
        teachers: teachersRes.data.length,
        rooms: roomsRes.data.length,
        students: studentsRes.data.length,
        slots: slotsRes.data.length,
      });
      setClassSectionCount(classSectionsRes.data.length);

      const sectionIdsWithSlots = new Set(slotsRes.data.map((s) => s.classSection?.id));
      const sectionIdsWithStudents = new Set(
        studentsRes.data.filter((s) => s.classSection?.id).map((s) => s.classSection.id)
      );
      const missing = classSectionsRes.data.filter(
        (cs) => !sectionIdsWithSlots.has(cs.id) && sectionIdsWithStudents.has(cs.id)
      );
      setClassSectionsWithoutSlots(missing);
      setLoaded(true);
    });

    staffingApi.getInsights().then((res) => setStaffingInsights(res.data));
  }, []);

  // Distinguishes "we checked and everything's fine" from "there's no data
  // to check yet" - otherwise a brand new, empty install looks identical to
  // a fully healthy one, which is misleading rather than reassuring.
  const hasAnyData = counts.teachers > 0 || counts.students > 0 || classSectionCount > 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={3}><StatCard label="Teachers" value={counts.teachers} /></Grid>
        <Grid item xs={3}><StatCard label="Rooms" value={counts.rooms} /></Grid>
        <Grid item xs={3}><StatCard label="Students" value={counts.students} /></Grid>
        <Grid item xs={3}><StatCard label="Timetable Slots" value={counts.slots} /></Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>Needs Attention</Typography>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {!loaded ? null : !hasAnyData ? (
          <Alert severity="info">
            No data yet - add some teachers, students, and class sections to start seeing insights here.
          </Alert>
        ) : classSectionsWithoutSlots.length === 0 ? (
          <Alert severity="success">All class sections have at least one scheduled slot.</Alert>
        ) : (
          classSectionsWithoutSlots.map((cs) => (
            <Alert severity="warning" key={cs.id}>
              Class section "{cs.name}" has no timetable slots scheduled yet.
            </Alert>
          ))
        )}
      </Stack>

      <Typography variant="h6" gutterBottom>Staffing Insights</Typography>
      <Stack spacing={1}>
        {!loaded ? null : !hasAnyData ? (
          <Alert severity="info">
            No data yet - staffing insights will appear once you've added teachers and students.
          </Alert>
        ) : staffingInsights.length === 0 ? (
          <Alert severity="success">No staffing concerns detected.</Alert>
        ) : (
          staffingInsights.map((insight, idx) => (
            <Alert severity="warning" key={idx}>
              {insight.message}
            </Alert>
          ))
        )}
      </Stack>
    </Box>
  );
}
