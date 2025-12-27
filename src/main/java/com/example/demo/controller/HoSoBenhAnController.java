package com.example.demo.controller;

import com.example.demo.entity.HoSoBenhAn;
import com.example.demo.enums.TrangThaiThanhToan;
import com.example.demo.service.HoSoBenhAnService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/hosobenhan")
public class HoSoBenhAnController {
    @Autowired
    private HoSoBenhAnService hoSoBenhAnService;

    @GetMapping
    public ResponseEntity<List<HoSoBenhAn>> getAll() {
        return ResponseEntity.ok(hoSoBenhAnService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<HoSoBenhAn> getById(@PathVariable Integer id) {
        Optional<HoSoBenhAn> hoSoBenhAn = hoSoBenhAnService.getById(id);
        return hoSoBenhAn.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/benhnhan/{maBenhNhan}")
    public ResponseEntity<List<HoSoBenhAn>> getByBenhNhan(@PathVariable Integer maBenhNhan) {
        return ResponseEntity.ok(hoSoBenhAnService.getByBenhNhan(maBenhNhan));
    }

    @GetMapping("/bacsi/{maBacSi}")
    public ResponseEntity<List<HoSoBenhAn>> getByBacSi(@PathVariable Integer maBacSi) {
        return ResponseEntity.ok(hoSoBenhAnService.getByBacSi(maBacSi));
    }

    @PostMapping
    public ResponseEntity<HoSoBenhAn> create(@RequestBody HoSoBenhAn hoSoBenhAn) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hoSoBenhAnService.create(hoSoBenhAn));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HoSoBenhAn> update(@PathVariable Integer id, @RequestBody HoSoBenhAn hoSoBenhAn) {
        try {
            return ResponseEntity.ok(hoSoBenhAnService.update(id, hoSoBenhAn));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/thanhtoan")
    public ResponseEntity<HoSoBenhAn> updatePaymentStatus(@PathVariable Integer id,
            @RequestBody TrangThaiThanhToan trangThaiThanhToan) {
        try {
            Optional<HoSoBenhAn> hoSoBenhAn = hoSoBenhAnService.getById(id);
            if (hoSoBenhAn.isPresent()) {
                HoSoBenhAn benhAn = hoSoBenhAn.get();
                benhAn.setTrangThaiThanhToan(trangThaiThanhToan);
                return ResponseEntity.ok(hoSoBenhAnService.update(id, benhAn));
            }
            return ResponseEntity.notFound().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        try {
            hoSoBenhAnService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
