package com.example.demo.controller;

import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.NguoiDungRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private NguoiDungRepository nguoiDungRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String username = payload.get("tenDangNhap");
        String password = payload.get("matKhau");

        if (username == null || password == null) {
            return ResponseEntity.badRequest().body("Username and password are required");
        }

        Optional<NguoiDung> userOpt = nguoiDungRepository.findByTenDangNhap(username);

        if (userOpt.isPresent()) {
            NguoiDung user = userOpt.get();
            // In a real app, use BCrypt or similar. Here we do simple string check as per
            // existing setup
            if (password.equals(user.getMatKhau()) || (user.getMatKhau() == null && password.isEmpty())) {
                return ResponseEntity.ok(user);
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody NguoiDung newUser) {
        if (newUser.getTenDangNhap() == null || newUser.getMatKhau() == null || newUser.getHoTen() == null) {
            return ResponseEntity.badRequest().body("Username, password, and full name are required");
        }

        if (nguoiDungRepository.findByTenDangNhap(newUser.getTenDangNhap()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already exists");
        }

        // Set default role to BENH_NHAN
        newUser.setVaiTro(com.example.demo.enums.VaiTro.BENH_NHAN);

        try {
            NguoiDung savedUser = nguoiDungRepository.save(newUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error creating user: " + e.getMessage());
        }
    }
}
