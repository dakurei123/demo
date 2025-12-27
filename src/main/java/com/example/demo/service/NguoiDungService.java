package com.example.demo.service;

import com.example.demo.entity.NguoiDung;
import com.example.demo.enums.VaiTro;
import com.example.demo.repository.NguoiDungRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class NguoiDungService {
    @Autowired
    private NguoiDungRepository nguoiDungRepository;

    public List<NguoiDung> getAll() {
        return nguoiDungRepository.findAll();
    }

    public Optional<NguoiDung> getById(Integer id) {
        return nguoiDungRepository.findById(id);
    }

    public NguoiDung create(NguoiDung nguoiDung) {
        // Allow empty password only for Bệnh nhân role
        if (nguoiDung.getVaiTro() == VaiTro.BENH_NHAN) {
            if (nguoiDung.getMatKhau() == null || nguoiDung.getMatKhau().trim().isEmpty()) {
                nguoiDung.setMatKhau(null);
            }
        } else {
            // For other roles, password is required
            if (nguoiDung.getMatKhau() == null || nguoiDung.getMatKhau().trim().isEmpty()) {
                throw new RuntimeException("Password is required for this role");
            }
        }
        return nguoiDungRepository.save(nguoiDung);
    }

    public NguoiDung update(Integer id, NguoiDung nguoiDung) {
        if (nguoiDungRepository.existsById(id)) {
            Optional<NguoiDung> existing = nguoiDungRepository.findById(id);
            if (existing.isPresent()) {
                NguoiDung existingUser = existing.get();
                nguoiDung.setMaNguoiDung(id);
                
                // Handle password based on role
                if (nguoiDung.getVaiTro() == VaiTro.BENH_NHAN) {
                    // For Bệnh nhân, allow null/empty password
                    if (nguoiDung.getMatKhau() == null || nguoiDung.getMatKhau().trim().isEmpty()) {
                        nguoiDung.setMatKhau(null);
                    }
                } else {
                    // For other roles, if password is empty, keep existing password (don't change it)
                    if (nguoiDung.getMatKhau() == null || nguoiDung.getMatKhau().trim().isEmpty()) {
                        nguoiDung.setMatKhau(existingUser.getMatKhau());
                    }
                }
            }
            return nguoiDungRepository.save(nguoiDung);
        }
        throw new RuntimeException("NguoiDung not found with id: " + id);
    }

    public void delete(Integer id) {
        if (nguoiDungRepository.existsById(id)) {
            nguoiDungRepository.deleteById(id);
        } else {
            throw new RuntimeException("NguoiDung not found with id: " + id);
        }
    }
}

