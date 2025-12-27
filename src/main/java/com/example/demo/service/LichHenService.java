package com.example.demo.service;

import com.example.demo.entity.LichHen;
import com.example.demo.entity.NguoiDung;
import com.example.demo.enums.TrangThaiLichHen;
import com.example.demo.repository.LichHenRepository;
import com.example.demo.repository.NguoiDungRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LichHenService {
    @Autowired
    private LichHenRepository lichHenRepository;

    @Autowired
    private NguoiDungRepository nguoiDungRepository;

    public List<LichHen> getAll() {
        return lichHenRepository.findAll();
    }

    public Optional<LichHen> getById(Integer id) {
        return lichHenRepository.findById(id);
    }

    public LichHen create(LichHen lichHen) {
        if (lichHen.getBenhNhan() != null && lichHen.getBenhNhan().getMaNguoiDung() != null) {
            Optional<NguoiDung> benhNhan = nguoiDungRepository.findById(lichHen.getBenhNhan().getMaNguoiDung());
            if (benhNhan.isPresent()) {
                lichHen.setBenhNhan(benhNhan.get());
            }
        }
        if (lichHen.getBacSi() != null && lichHen.getBacSi().getMaNguoiDung() != null) {
            Optional<NguoiDung> bacSi = nguoiDungRepository.findById(lichHen.getBacSi().getMaNguoiDung());
            if (bacSi.isPresent()) {
                lichHen.setBacSi(bacSi.get());
            }
        }
        if (lichHen.getTrangThai() == null) {
            lichHen.setTrangThai(TrangThaiLichHen.CHO_KHAM);
        }
        return lichHenRepository.save(lichHen);
    }

    public LichHen update(Integer id, LichHen lichHen) {
        if (lichHenRepository.existsById(id)) {
            lichHen.setMaLichHen(id);
            if (lichHen.getBenhNhan() != null && lichHen.getBenhNhan().getMaNguoiDung() != null) {
                Optional<NguoiDung> benhNhan = nguoiDungRepository.findById(lichHen.getBenhNhan().getMaNguoiDung());
                if (benhNhan.isPresent()) {
                    lichHen.setBenhNhan(benhNhan.get());
                }
            }
            if (lichHen.getBacSi() != null && lichHen.getBacSi().getMaNguoiDung() != null) {
                Optional<NguoiDung> bacSi = nguoiDungRepository.findById(lichHen.getBacSi().getMaNguoiDung());
                if (bacSi.isPresent()) {
                    lichHen.setBacSi(bacSi.get());
                }
            }
            // Update MaBenhAn if provided
            if (lichHen.getMaBenhAn() != null) {
                lichHen.setMaBenhAn(lichHen.getMaBenhAn());
            }
            return lichHenRepository.save(lichHen);
        }
        throw new RuntimeException("LichHen not found with id: " + id);
    }

    public void delete(Integer id) {
        if (lichHenRepository.existsById(id)) {
            lichHenRepository.deleteById(id);
        } else {
            throw new RuntimeException("LichHen not found with id: " + id);
        }
    }

    public List<LichHen> getByBenhNhan(Integer maBenhNhan) {
        return lichHenRepository.findByBenhNhan_MaNguoiDung(maBenhNhan);
    }

    public List<LichHen> getByBacSi(Integer maBacSi) {
        return lichHenRepository.findByBacSi_MaNguoiDung(maBacSi);
    }
}
