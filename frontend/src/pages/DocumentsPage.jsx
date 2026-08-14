import { useEffect, useState } from "react";
import { Box, Typography, Paper, Button, Chip, IconButton, Alert, CircularProgress, MenuItem, TextField, Stack, Divider } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DescriptionIcon from "@mui/icons-material/Description";
import { documentApi } from "../api/documents";

const DOC_TYPES = ["ADMISSION_FORM", "ID_CARD", "FEE_RECEIPT", "OTHER"];

const statusColor = {
  PENDING_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "error",
};

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState("ADMISSION_FORM");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadDocuments = () => {
    documentApi.getAll().then((res) => setDocuments(res.data));
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("documentType", docType);

    try {
      await documentApi.upload(formData);
      setSelectedFile(null);
      loadDocuments();
    } catch (err) {
      setError(err.response?.data || "Upload/OCR failed - check the backend logs");
    } finally {
      setUploading(false);
    }
  };

  const handleApprove = async (id) => {
    await documentApi.approve(id);
    loadDocuments();
  };

  const handleReject = async (id) => {
    await documentApi.reject(id);
    loadDocuments();
  };

  const handleDelete = async (id) => {
    await documentApi.delete(id);
    loadDocuments();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>AI Document Reader</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Upload a photo or PDF of a paper form. Text is automatically extracted - review and approve before it's treated as verified data.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <TextField label="Document Type" select value={docType} onChange={(e) => setDocType(e.target.value)} size="small" sx={{ minWidth: 180 }}>
          {DOC_TYPES.map((t) => <MenuItem key={t} value={t}>{t.replace("_", " ")}</MenuItem>)}
        </TextField>

        <Button variant="outlined" component="label" startIcon={<UploadFileIcon />}>
          {selectedFile ? selectedFile.name : "Choose Image or PDF"}
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            hidden
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </Button>

        <Button variant="contained" onClick={handleUpload} disabled={!selectedFile || uploading}>
          {uploading ? <CircularProgress size={20} /> : "Upload & Extract"}
        </Button>
      </Paper>

      {documents.length === 0 && (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">No documents uploaded yet.</Typography>
        </Paper>
      )}

      <Stack spacing={2}>
        {documents.map((doc) => (
          <Paper key={doc.id} sx={{ p: 2 }}>
            <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between", gap: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, minWidth: 0 }}>
                <DescriptionIcon color="action" sx={{ mt: 0.5, flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, wordBreak: "break-word" }}
                  >
                    {doc.originalFileName || "Untitled file"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {doc.documentType?.replace("_", " ")}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                <Chip label={doc.status} color={statusColor[doc.status]} size="small" />
                {doc.status === "PENDING_REVIEW" && (
                  <>
                    <IconButton size="small" color="success" onClick={() => handleApprove(doc.id)}>
                      <CheckIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleReject(doc.id)}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </>
                )}
                <IconButton size="small" onClick={() => handleDelete(doc.id)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
              Extracted text:
            </Typography>
            <Box
              sx={{
                bgcolor: "#f9fafb",
                borderRadius: 1,
                p: 1.5,
                maxHeight: 160,
                overflowY: "auto",
                whiteSpace: "pre-wrap",
                fontSize: "0.875rem",
                fontFamily: "monospace",
                textAlign: "left",
              }}
            >
              {doc.extractedDataJson || <em>No text found in this document.</em>}
            </Box>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}
