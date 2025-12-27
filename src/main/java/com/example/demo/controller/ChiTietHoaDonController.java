package com.example.demo.controller;

import com.example.demo.entity.ChiTietHoaDon;
import com.example.demo.service.ChiTietHoaDonService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/chitiethoadon")
public class ChiTietHoaDonController {
    @Autowired
    private ChiTietHoaDonService chiTietHoaDonService;

    @GetMapping
    public ResponseEntity<List<ChiTietHoaDon>> getAll() {
        return ResponseEntity.ok(chiTietHoaDonService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ChiTietHoaDon> getById(@PathVariable Integer id) {
        Optional<ChiTietHoaDon> chiTietHoaDon = chiTietHoaDonService.getById(id);
        return chiTietHoaDon.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/benhan/{maBenhAn}")
    public ResponseEntity<List<ChiTietHoaDon>> getByBenhAn(@PathVariable Integer maBenhAn) {
        return ResponseEntity.ok(chiTietHoaDonService.getByBenhAn(maBenhAn));
    }

    @PostMapping
    public ResponseEntity<ChiTietHoaDon> create(@RequestBody ChiTietHoaDon chiTietHoaDon) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chiTietHoaDonService.create(chiTietHoaDon));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ChiTietHoaDon> update(@PathVariable Integer id, @RequestBody ChiTietHoaDon chiTietHoaDon) {
        try {
            return ResponseEntity.ok(chiTietHoaDonService.update(id, chiTietHoaDon));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        try {
            chiTietHoaDonService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
