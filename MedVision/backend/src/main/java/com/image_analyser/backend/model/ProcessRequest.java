package com.image_analyser.backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProcessRequest {
    private String       filePath;
    private String       originalName;
    private List<String> operations;
    private String       fileType;   // "image" | "video"
}