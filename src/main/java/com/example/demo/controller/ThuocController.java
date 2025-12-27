package com.example.demo.controller;

import com.example.demo.entity.Thuoc;
import com.example.demo.service.ThuocService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/thuoc")
public class ThuocController {
    @Autowired
    private ThuocService thuocService;

    @GetMapping
    public ResponseEntity<List<Thuoc>> getAll() {
        return ResponseEntity.ok(thuocService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Thuoc> getById(@PathVariable Integer id) {
        Optional<Thuoc> thuoc = thuocService.getById(id);
        return thuoc.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Thuoc>> searchByTen(@RequestParam String ten) {
        return ResponseEntity.ok(thuocService.searchByTen(ten));
    }

    @PostMapping
    public ResponseEntity<Thuoc> create(@RequestBody Thuoc thuoc) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(thuocService.create(thuoc));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Thuoc> update(@PathVariable Integer id, @RequestBody Thuoc thuoc) {
        try {
            return ResponseEntity.ok(thuocService.update(id, thuoc));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        try {
            thuocService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

