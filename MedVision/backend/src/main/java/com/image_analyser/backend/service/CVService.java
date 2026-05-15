package com.image_analyser.backend.service;

import com.image_analyser.backend.model.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@Service
public class CVService {

    @Value("${cv.service.url}")
    private String cvServiceUrl;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "video/mp4"
    );
    private static final int  MAX_FILES = 5;
    private static final long MAX_SIZE  = 10L * 1024 * 1024;

    public ProcessResponse processAll(MultipartFile[] files, List<String> operations) {

        if (files.length == 0)
            throw new IllegalArgumentException("No files provided.");
        if (files.length > MAX_FILES)
            throw new IllegalArgumentException("Maximum " + MAX_FILES + " files allowed.");

        for (MultipartFile f : files) {
            if (f.getSize() > MAX_SIZE)
                throw new IllegalArgumentException(f.getOriginalFilename() + " exceeds 10MB.");
            if (!ALLOWED_TYPES.contains(f.getContentType()))
                throw new IllegalArgumentException(
                        f.getOriginalFilename() + ": unsupported type " + f.getContentType());
        }

        Path uploadPath = Path.of(uploadDir);
        try { Files.createDirectories(uploadPath); }
        catch (IOException e) { throw new RuntimeException("Cannot create upload directory."); }

        List<ProcessResponse.FileResult> results = new ArrayList<>();
        for (MultipartFile file : files) {
            results.add(processSingleFile(file, operations, uploadPath));
        }

        long failed = results.stream().filter(r -> r.getError() != null).count();

        ProcessResponse response = new ProcessResponse();
        response.setSuccess(failed == 0);
        response.setResults(results);
        response.setTotalFiles(files.length);
        response.setFailedFiles((int) failed);
        return response;
    }

    private ProcessResponse.FileResult processSingleFile(
            MultipartFile file, List<String> operations, Path uploadPath) {

        ProcessResponse.FileResult result = new ProcessResponse.FileResult();
        result.setFileName(file.getOriginalFilename());

        try {
            String uuid     = UUID.randomUUID().toString();
            String ext      = getExt(file.getOriginalFilename());
            Path   savePath = uploadPath.resolve(uuid + "." + ext);
            file.transferTo(savePath);

            String fileType = file.getContentType().startsWith("video") ? "video" : "image";

            ProcessRequest req = new ProcessRequest(
                    savePath.toAbsolutePath().toString(),
                    file.getOriginalFilename(),
                    operations,
                    fileType
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<ProcessRequest> entity = new HttpEntity<>(req, headers);

            var pyResponse = restTemplate.exchange(
                    cvServiceUrl + "/process",
                    HttpMethod.POST,
                    entity,
                    ProcessResponse.FileResult.class
            );
            return pyResponse.getBody();

        } catch (Exception e) {
            result.setError(e.getMessage());
            return result;
        }
    }

    private String getExt(String name) {
        int i = name.lastIndexOf('.');
        return i >= 0 ? name.substring(i + 1) : "jpg";
    }
}