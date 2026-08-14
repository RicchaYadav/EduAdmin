import { useEffect, useRef, useState } from "react";
import { Box, Typography, Paper, Tabs, Tab, Grid, Table, TableHead, TableRow, TableCell, TableBody, Alert, Chip } from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { studentApi, attendanceApi } from "../api/entities";

function QrCodesTab({ students }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Each student gets a unique QR code encoding their student ID. Print these once and hand them out (on a card or lanyard) -
        scanning one on the "Scan Attendance" tab marks that student present for today.
      </Typography>
      <Grid container spacing={2}>
        {students.map((student) => (
          <Grid item xs={6} sm={4} md={3} key={student.id}>
            <Paper sx={{ p: 2, textAlign: "center" }}>
              <QRCodeSVG value={String(student.id)} size={120} />
              <Typography variant="subtitle2" sx={{ mt: 1 }}>{student.name}</Typography>
              <Typography variant="caption" color="text.secondary">Roll No. {student.rollNumber}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      {students.length === 0 && (
        <Alert severity="info">No students yet - add some on the Students page first.</Alert>
      )}
    </Box>
  );
}

function ScanTab({ students, onMarked }) {
  const [statusMessage, setStatusMessage] = useState("");
  const [statusSeverity, setStatusSeverity] = useState("info");
  const scannerRef = useRef(null);

  useEffect(() => {
    // html5-qrcode takes over the DOM node with this ID and renders the
    // camera feed + scan box into it.
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 220 }, false);
    scannerRef.current = scanner;

    scanner.render(
      async (decodedText) => {
        // decodedText is the raw string encoded in the QR code - in our case,
        // that's just the student's numeric ID (see QrCodesTab above)
        const student = students.find((s) => String(s.id) === decodedText.trim());

        if (!student) {
          setStatusSeverity("error");
          setStatusMessage("QR code doesn't match any known student.");
          return;
        }

        try {
          await attendanceApi.create({
            student: { id: student.id },
            date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
            status: "PRESENT",
          });
          setStatusSeverity("success");
          setStatusMessage(`${student.name} marked present.`);
          onMarked();
        } catch (err) {
          if (err.response?.status === 409) {
            setStatusSeverity("warning");
            setStatusMessage(err.response.data); // "already marked" message from backend
          } else {
            setStatusSeverity("error");
            setStatusMessage("Failed to mark attendance.");
          }
        }
      },
      () => {
        // fires continuously while no QR code is in view - intentionally ignored,
        // this isn't an error, just "nothing detected in this frame yet"
      }
    );

    // Cleanup: stop the camera when leaving this tab/page, otherwise the
    // browser keeps the webcam active in the background
    return () => {
      scanner.clear().catch(() => {});
    };
  }, [students, onMarked]);

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Point a student's QR code at the camera to mark them present for today.
      </Typography>
      {statusMessage && (
        <Alert severity={statusSeverity} sx={{ mb: 2 }} onClose={() => setStatusMessage("")}>
          {statusMessage}
        </Alert>
      )}
      <Paper sx={{ p: 2, maxWidth: 400 }}>
        <div id="qr-reader" />
      </Paper>
    </Box>
  );
}

export default function AttendancePage() {
  const [tab, setTab] = useState(0);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);

  const loadStudents = () => studentApi.getAll().then((res) => setStudents(res.data));
  const loadRecords = () => attendanceApi.getAll().then((res) => setRecords(res.data));

  useEffect(() => {
    loadStudents();
    loadRecords();
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todaysRecords = records.filter((r) => r.date === today);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Attendance</Typography>

      <Alert severity="info" sx={{ mb: 2 }}>
        This uses QR codes rather than physical RFID hardware, since RFID readers require
        dedicated equipment. The architecture is identical either way - a cheap USB RFID
        reader acts as a keyboard-emulation device, so swapping QR scanning for an RFID tap
        would mean replacing the camera scanner with a focused text input, without changing
        the backend at all.
      </Alert>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Student QR Codes" />
        <Tab label="Scan Attendance" />
        <Tab label="Today's Log" />
      </Tabs>

      {tab === 0 && <QrCodesTab students={students} />}
      {tab === 1 && <ScanTab students={students} onMarked={loadRecords} />}
      {tab === 2 && (
        <Paper sx={{ overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {todaysRecords.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{r.student?.name}</TableCell>
                  <TableCell>{r.date}</TableCell>
                  <TableCell><Chip label={r.status} color="success" size="small" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {todaysRecords.length === 0 && (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography color="text.secondary">No attendance marked yet today.</Typography>
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
}
