package com.example.demo.controller;

import com.example.demo.entity.LichHen;
import com.example.demo.service.LichHenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/lichhen")
public class LichHenController {
    @Autowired
    private LichHenService lichHenService;

    @GetMapping
    public ResponseEntity<List<LichHen>> getAll() {
        return ResponseEntity.ok(lichHenService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LichHen> getById(@PathVariable Integer id) {
        Optional<LichHen> lichHen = lichHenService.getById(id);
        return lichHen.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/benhnhan/{maBenhNhan}")
    public ResponseEntity<List<LichHen>> getByBenhNhan(@PathVariable Integer maBenhNhan) {
        return ResponseEntity.ok(lichHenService.getByBenhNhan(maBenhNhan));
    }

    @GetMapping("/bacsi/{maBacSi}")
    public ResponseEntity<List<LichHen>> getByBacSi(@PathVariable Integer maBacSi) {
        return ResponseEntity.ok(lichHenService.getByBacSi(maBacSi));
    }

    @PostMapping
    public ResponseEntity<LichHen> create(@RequestBody LichHen lichHen) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(lichHenService.create(lichHen));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LichHen> update(@PathVariable Integer id, @RequestBody LichHen lichHen) {
        try {
            return ResponseEntity.ok(lichHenService.update(id, lichHen));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        try {
            lichHenService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

