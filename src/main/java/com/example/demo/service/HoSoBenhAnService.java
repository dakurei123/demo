package com.example.demo.service;

import com.example.demo.entity.HoSoBenhAn;
import com.example.demo.entity.NguoiDung;
import com.example.demo.enums.TrangThaiThanhToan;
import com.example.demo.repository.HoSoBenhAnRepository;
import com.example.demo.repository.NguoiDungRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class HoSoBenhAnService {
    @Autowired
    private HoSoBenhAnRepository hoSoBenhAnRepository;

    @Autowired
    private NguoiDungRepository nguoiDungRepository;

    public List<HoSoBenhAn> getAll() {
        return hoSoBenhAnRepository.findAll();
    }

    public Optional<HoSoBenhAn> getById(Integer id) {
        return hoSoBenhAnRepository.findById(id);
    }

    public HoSoBenhAn create(HoSoBenhAn hoSoBenhAn) {
        if (hoSoBenhAn.getBenhNhan() != null && hoSoBenhAn.getBenhNhan().getMaNguoiDung() != null) {
            Optional<NguoiDung> benhNhan = nguoiDungRepository.findById(hoSoBenhAn.getBenhNhan().getMaNguoiDung());
            if (benhNhan.isPresent()) {
                hoSoBenhAn.setBenhNhan(benhNhan.get());
            }
        }
        if (hoSoBenhAn.getBacSi() != null && hoSoBenhAn.getBacSi().getMaNguoiDung() != null) {
            Optional<NguoiDung> bacSi = nguoiDungRepository.findById(hoSoBenhAn.getBacSi().getMaNguoiDung());
            if (bacSi.isPresent()) {
                hoSoBenhAn.setBacSi(bacSi.get());
            }
        }
        // Initialize invoice fields with defaults if not set
        if (hoSoBenhAn.getTongTien() == null) {
            hoSoBenhAn.setTongTien(BigDecimal.ZERO);
        }
        if (hoSoBenhAn.getTrangThaiThanhToan() == null) {
            hoSoBenhAn.setTrangThaiThanhToan(TrangThaiThanhToan.CHUA_THANH_TOAN);
        }
        return hoSoBenhAnRepository.save(hoSoBenhAn);
    }

    public HoSoBenhAn update(Integer id, HoSoBenhAn hoSoBenhAn) {
        if (hoSoBenhAnRepository.existsById(id)) {
            hoSoBenhAn.setMaBenhAn(id);
            if (hoSoBenhAn.getBenhNhan() != null && hoSoBenhAn.getBenhNhan().getMaNguoiDung() != null) {
                Optional<NguoiDung> benhNhan = nguoiDungRepository.findById(hoSoBenhAn.getBenhNhan().getMaNguoiDung());
                if (benhNhan.isPresent()) {
                    hoSoBenhAn.setBenhNhan(benhNhan.get());
                }
            }
            if (hoSoBenhAn.getBacSi() != null && hoSoBenhAn.getBacSi().getMaNguoiDung() != null) {
                Optional<NguoiDung> bacSi = nguoiDungRepository.findById(hoSoBenhAn.getBacSi().getMaNguoiDung());
                if (bacSi.isPresent()) {
                    hoSoBenhAn.setBacSi(bacSi.get());
                }
            }
            return hoSoBenhAnRepository.save(hoSoBenhAn);
        }
        throw new RuntimeException("HoSoBenhAn not found with id: " + id);
    }

    public void delete(Integer id) {
        if (hoSoBenhAnRepository.existsById(id)) {
            hoSoBenhAnRepository.deleteById(id);
        } else {
            throw new RuntimeException("HoSoBenhAn not found with id: " + id);
        }
    }

    public List<HoSoBenhAn> getByBenhNhan(Integer maBenhNhan) {
        return hoSoBenhAnRepository.findByBenhNhan_MaNguoiDung(maBenhNhan);
    }

    public List<HoSoBenhAn> getByBacSi(Integer maBacSi) {
        return hoSoBenhAnRepository.findByBacSi_MaNguoiDung(maBacSi);
    }
}
