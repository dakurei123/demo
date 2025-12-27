package com.example.demo.service;

import com.example.demo.entity.Thuoc;
import com.example.demo.repository.ThuocRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ThuocService {
    @Autowired
    private ThuocRepository thuocRepository;

    public List<Thuoc> getAll() {
        return thuocRepository.findAll();
    }

    public Optional<Thuoc> getById(Integer id) {
        return thuocRepository.findById(id);
    }

    public Thuoc create(Thuoc thuoc) {
        if (thuoc.getSoLuongKho() == null) {
            thuoc.setSoLuongKho(0);
        }
        return thuocRepository.save(thuoc);
    }

    public Thuoc update(Integer id, Thuoc thuoc) {
        if (thuocRepository.existsById(id)) {
            thuoc.setMaThuoc(id);
            if (thuoc.getSoLuongKho() == null) {
                thuoc.setSoLuongKho(0);
            }
            return thuocRepository.save(thuoc);
        }
        throw new RuntimeException("Thuoc not found with id: " + id);
    }

    public void delete(Integer id) {
        if (thuocRepository.existsById(id)) {
            thuocRepository.deleteById(id);
        } else {
            throw new RuntimeException("Thuoc not found with id: " + id);
        }
    }

    public List<Thuoc> searchByTen(String tenThuoc) {
        return thuocRepository.findByTenThuocContaining(tenThuoc);
    }
}

