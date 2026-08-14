package com.school.admin.controller;

import com.school.admin.entity.UploadedDocument;
import com.school.admin.repository.UploadedDocumentRepository;
import com.school.admin.service.DocumentOcrService;
import com.school.admin.service.PdfFormService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentOcrService ocrService;
    private final PdfFormService pdfFormService;
    private final UploadedDocumentRepository documentRepository;

    public DocumentController(DocumentOcrService ocrService, PdfFormService pdfFormService, UploadedDocumentRepository documentRepository) {
        this.ocrService = ocrService;
        this.pdfFormService = pdfFormService;
        this.documentRepository = documentRepository;
    }

    @GetMapping
    public List<UploadedDocument> getAll() {
        return documentRepository.findAll();
    }

    // Accepts a multipart file upload (an image of a paper form), runs OCR on it,
    // and saves the extracted text with status PENDING_REVIEW - an admin then
    // reviews it in the dashboard before it's treated as trusted data.
    @PostMapping("/upload")
    public ResponseEntity<?> uploadAndExtract(@RequestParam("file") MultipartFile file,
                                               @RequestParam(value = "documentType", defaultValue = "ADMISSION_FORM") String documentType) {
        try {
            String extractedText;

            // Two different document types need two different extraction methods:
            // - A fillable PDF with typed-in answers -> read the exact field values
            //   directly with PDFBox (100% accurate, no OCR guessing)
            // - Everything else (photos, scanned/flat PDFs) -> OCR the visible text
            // Three extraction methods, tried in order of accuracy:
            // 1. Fillable PDF form fields (exact, no guessing) - PdfFormService
            // 2. Native PDF with a real embedded text layer, sorted by visual
            //    position - fixes multi-column layouts (labels vs values) that
            //    a naive text dump would jumble
            // 3. OCR - the fallback for photos and scanned/flat PDFs with no
            //    text layer at all
            if (pdfFormService.hasFilledFormFields(file)) {
                extractedText = pdfFormService.extractFormFieldsAsText(file);
            } else if (pdfFormService.hasEmbeddedText(file)) {
                extractedText = pdfFormService.extractEmbeddedTextSortedByPosition(file);
            } else {
                extractedText = ocrService.extractTextFromImage(file);
            }

            UploadedDocument doc = new UploadedDocument();
            doc.setDocumentType(documentType);
            doc.setOriginalFileName(file.getOriginalFilename());
            doc.setExtractedDataJson(extractedText);
            doc.setStatus(UploadedDocument.ReviewStatus.PENDING_REVIEW);
            doc.setUploadedAt(LocalDateTime.now());

            UploadedDocument saved = documentRepository.save(doc);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("OCR processing failed: " + e.getMessage());
        }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<UploadedDocument> approve(@PathVariable Long id) {
        return documentRepository.findById(id)
                .map(doc -> {
                    doc.setStatus(UploadedDocument.ReviewStatus.APPROVED);
                    return ResponseEntity.ok(documentRepository.save(doc));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<UploadedDocument> reject(@PathVariable Long id) {
        return documentRepository.findById(id)
                .map(doc -> {
                    doc.setStatus(UploadedDocument.ReviewStatus.REJECTED);
                    return ResponseEntity.ok(documentRepository.save(doc));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        documentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
