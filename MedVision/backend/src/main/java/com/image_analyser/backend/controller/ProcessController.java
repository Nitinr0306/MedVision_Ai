package com.image_analyser.backend.controller;

import com.image_analyser.backend.model.ProcessResponse;
import com.image_analyser.backend.service.CVService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProcessController {

    private final CVService cvService;
    private final ObjectMapper mapper;

    @PostMapping("/process")
    public ResponseEntity<ProcessResponse> process(
            @RequestParam("files")      MultipartFile[] files,
            @RequestParam("operations") String operationsJson
    ) throws Exception {

        List<String> operations = mapper.readValue(
                operationsJson,
                mapper.getTypeFactory().constructCollectionType(List.class, String.class)
        );
        return ResponseEntity.ok(cvService.processAll(files, operations));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("{\"status\":\"UP\",\"service\":\"MedVision AI\"}");
    }
}