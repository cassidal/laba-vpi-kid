package ru.kid.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kid.service.ReportService;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {
    @Autowired
    private ReportService reportService;

    @GetMapping("/performance")
    public ResponseEntity<Map<String, Object>> getPerformanceReport() {
        Map<String, Object> report = reportService.getPerformanceReport();
        return ResponseEntity.ok(report);
    }
}

