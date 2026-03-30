package com.lavish.portfolio.controller;

import com.lavish.portfolio.analytics.AnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ResumeController {

    private final AnalyticsService analyticsService;

    @Value("${resume.file.id:1Ax3YKsWMM4rowNN-hZoLU_669uUe7uIyglkUR06zH74}")
    private String resumeFileId;

    @Value("${resume.file.type:doc}")
    private String resumeFileType;

    /** Returns the Google preview/embed URL (does NOT redirect to download). */
    @GetMapping("/resume/preview-url")
    public ResponseEntity<Map<String, String>> getPreviewUrl(HttpServletRequest request) {
        analyticsService.record(request, "RESUME_PREVIEW");
        String previewUrl;
        if ("drive".equalsIgnoreCase(resumeFileType)) {
            previewUrl = "https://drive.google.com/file/d/" + resumeFileId + "/preview";
        } else {
            previewUrl = "https://docs.google.com/document/d/" + resumeFileId + "/preview";
        }
        log.info("Resume preview requested → {}", previewUrl);
        return ResponseEntity.ok(Map.of("url", previewUrl));
    }

    /** Redirects to export/download URL and tracks analytics. */
    @GetMapping("/resume")
    public RedirectView downloadResume(HttpServletRequest request) {
        analyticsService.record(request, "RESUME_DOWNLOAD");
        String exportUrl;
        if ("drive".equalsIgnoreCase(resumeFileType)) {
            exportUrl = "https://drive.google.com/uc?export=download&id=" + resumeFileId;
        } else {
            exportUrl = "https://docs.google.com/document/d/" + resumeFileId + "/export?format=pdf";
        }
        log.info("Resume download requested → {}", exportUrl);
        RedirectView rv = new RedirectView(exportUrl);
        rv.setStatusCode(HttpStatus.FOUND);
        return rv;
    }
}
