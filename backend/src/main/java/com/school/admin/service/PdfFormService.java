package com.school.admin.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

// Handles the OTHER kind of PDF: an interactive/fillable form (an "AcroForm"),
// where typed answers live in real form-field data structures rather than
// being drawn as visible text on the page. OCR can't reliably see these -
// this reads them directly from the PDF's internal data, which is exact,
// not a guess.
@Service
public class PdfFormService {

    // Quick check: does this PDF have any fillable form fields with actual
    // values typed into them? If yes, we'll use PDFBox instead of OCR for it.
    public boolean hasFilledFormFields(MultipartFile file) throws IOException {
        if (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            return false;
        }

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
            if (acroForm == null) return false;

            for (PDField field : acroForm.getFieldTree()) {
                String value = field.getValueAsString();
                if (value != null && !value.trim().isEmpty()) {
                    return true; // found at least one filled-in field
                }
            }
        }
        return false;
    }

    // Checks if this PDF has a real, extractable text layer at all - true for
    // native/typed PDFs, false for a scanned image saved as PDF (which has no
    // text layer, just a picture of a page - that case needs OCR instead).
    public boolean hasEmbeddedText(MultipartFile file) throws IOException {
        if (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            return false;
        }
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            return text != null && !text.trim().isEmpty();
        }
    }

    // Extracts the embedded text, but sorted by each character's actual X/Y
    // position on the page rather than the order it was written into the PDF's
    // internal content stream. This is the key fix for two-column layouts
    // (label column + value column) where stream order groups all labels
    // together and all values together - position-based sorting reads left to
    // right, top to bottom instead, which naturally pairs each label with the
    // value sitting next to it on the same line.
    public String extractEmbeddedTextSortedByPosition(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        }
    }


    // Pulls every fillable-form field name + its typed value into an ordered map,
    // so the frontend doesn't need to know which method was used.
    public String extractFormFieldsAsText(MultipartFile file) throws IOException {
        Map<String, String> fields = new LinkedHashMap<>();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
            if (acroForm != null) {
                for (PDField field : acroForm.getFieldTree()) {
                    String value = field.getValueAsString();
                    if (value != null && !value.trim().isEmpty()) {
                        fields.put(field.getFullyQualifiedName(), value);
                    }
                }
            }
        }

        StringBuilder result = new StringBuilder();
        fields.forEach((label, value) -> result.append(label).append(": ").append(value).append("\n"));
        return result.toString();
    }
}
