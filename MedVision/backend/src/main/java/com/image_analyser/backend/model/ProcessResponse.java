package com.image_analyser.backend.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data @NoArgsConstructor
public class ProcessResponse {

    private boolean          success;
    private List<FileResult> results;
    private int              totalFiles;
    private int              failedFiles;

    @Data @NoArgsConstructor
    public static class FileResult {
        private String              fileName;
        private List<OutputImage>   outputImages;
        private String              ocrText;
        private Map<String, Object> medicalData;
        private Map<String, Object> metadata;
        private String              error;
    }

    @Data @NoArgsConstructor
    public static class OutputImage {
        private String operation;
        private String base64;
        private String label;
    }
}