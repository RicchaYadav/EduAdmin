package com.school.admin.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

// This service does the actual "AI Document Reader" work from the brief:
// takes an uploaded image of a paper form, sends it to OCR.space's free API,
// and gets back the raw text found in the image.
//
// Why an external API instead of a local library (like Tesseract): OCR.space
// requires zero server setup - just an HTTP call - so it works exactly the
// same on your laptop and after deploying to Render/Railway/etc, with no
// native binaries to install.
@Service
public class DocumentOcrService {

    // Get your own free key at https://ocr.space/ocrapi - no credit card needed.
    // "helloworld" below is OCR.space's own public demo key, which works for
    // testing but is rate-limited and shared by everyone - swap in your real
    // key before the actual hackathon demo.
    @Value("${ocr.space.api.key:helloworld}")
    private String apiKey;

    private static final String OCR_SPACE_URL = "https://api.ocr.space/parse/image";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String extractTextFromImage(MultipartFile file) throws IOException {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("apikey", apiKey);
        body.add("language", "eng");
        body.add("isOverlayRequired", "false");

        // Explicitly tell OCR.space the file type instead of relying purely on
        // auto-detection - more reliable for PDFs specifically
        String filename = file.getOriginalFilename();
        if (filename != null && filename.toLowerCase().endsWith(".pdf")) {
            body.add("filetype", "PDF");
        }
        // Wrapping the file bytes so Spring's RestTemplate sends it as a real
        // multipart file part, not just raw bytes
        body.add("file", new org.springframework.core.io.ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename();
            }
        });

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        String response = restTemplate.postForObject(OCR_SPACE_URL, requestEntity, String.class);

        // OCR.space returns a JSON structure like:
        // { "ParsedResults": [ { "ParsedText": "...the extracted text..." } ] }
        JsonNode root = objectMapper.readTree(response);
        JsonNode parsedResults = root.path("ParsedResults");

        if (parsedResults.isArray() && parsedResults.size() > 0) {
            return parsedResults.get(0).path("ParsedText").asText();
        }

        return "";
    }
}
