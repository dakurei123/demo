package com.example.demo.service;

import com.example.demo.entity.ChiTietHoaDon;
import com.example.demo.entity.HoSoBenhAn;
import com.example.demo.entity.Thuoc;
import com.example.demo.repository.ChiTietHoaDonRepository;
import com.example.demo.repository.HoSoBenhAnRepository;
import com.example.demo.repository.ThuocRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ChiTietHoaDonService {
    @Autowired
    private ChiTietHoaDonRepository chiTietHoaDonRepository;

    @Autowired
    private HoSoBenhAnRepository hoSoBenhAnRepository;

    @Autowired
    private ThuocRepository thuocRepository;

    public List<ChiTietHoaDon> getAll() {
        return chiTietHoaDonRepository.findAll();
    }

    public Optional<ChiTietHoaDon> getById(Integer id) {
        return chiTietHoaDonRepository.findById(id);
    }

    public ChiTietHoaDon create(ChiTietHoaDon chiTietHoaDon) {
        if (chiTietHoaDon.getBenhAn() != null && chiTietHoaDon.getBenhAn().getMaBenhAn() != null) {
            Optional<HoSoBenhAn> benhAn = hoSoBenhAnRepository.findById(chiTietHoaDon.getBenhAn().getMaBenhAn());
            if (benhAn.isPresent()) {
                chiTietHoaDon.setBenhAn(benhAn.get());
            }
        }
        if (chiTietHoaDon.getThuoc() != null && chiTietHoaDon.getThuoc().getMaThuoc() != null) {
            Optional<Thuoc> thuocOpt = thuocRepository.findById(chiTietHoaDon.getThuoc().getMaThuoc());
            if (thuocOpt.isPresent()) {
                Thuoc thuoc = thuocOpt.get();
                // Reduce inventory
                if (chiTietHoaDon.getSoLuong() != null) {
                    thuoc.setSoLuongKho(thuoc.getSoLuongKho() - chiTietHoaDon.getSoLuong());
                    thuocRepository.save(thuoc);
                }
                chiTietHoaDon.setThuoc(thuoc);
            }
        }
        ChiTietHoaDon saved = chiTietHoaDonRepository.save(chiTietHoaDon);

        // Update TongTien in HoSoBenhAn
        updateBenhAnTotal(saved.getBenhAn().getMaBenhAn());

        return saved;
    }

    public ChiTietHoaDon update(Integer id, ChiTietHoaDon chiTietHoaDon) {
        if (chiTietHoaDonRepository.existsById(id)) {
            // Get old data to restore inventory
            ChiTietHoaDon oldDetail = chiTietHoaDonRepository.findById(id).get();
            if (oldDetail.getThuoc() != null && oldDetail.getSoLuong() != null) {
                Thuoc oldThuoc = oldDetail.getThuoc();
                oldThuoc.setSoLuongKho(oldThuoc.getSoLuongKho() + oldDetail.getSoLuong());
                thuocRepository.save(oldThuoc);
            }

            chiTietHoaDon.setMaChiTiet(id);
            if (chiTietHoaDon.getBenhAn() != null && chiTietHoaDon.getBenhAn().getMaBenhAn() != null) {
                Optional<HoSoBenhAn> benhAn = hoSoBenhAnRepository.findById(chiTietHoaDon.getBenhAn().getMaBenhAn());
                if (benhAn.isPresent()) {
                    chiTietHoaDon.setBenhAn(benhAn.get());
                }
            }
            if (chiTietHoaDon.getThuoc() != null && chiTietHoaDon.getThuoc().getMaThuoc() != null) {
                Optional<Thuoc> thuocOpt = thuocRepository.findById(chiTietHoaDon.getThuoc().getMaThuoc());
                if (thuocOpt.isPresent()) {
                    Thuoc thuoc = thuocOpt.get();
                    // Reduce inventory for new quantity/medicine
                    if (chiTietHoaDon.getSoLuong() != null) {
                        // Re-fetch in case it was the same as oldThuoc and we just added to it
                        Optional<Thuoc> freshThuocOpt = thuocRepository.findById(thuoc.getMaThuoc());
                        if (freshThuocOpt.isPresent()) {
                            Thuoc freshThuoc = freshThuocOpt.get();
                            freshThuoc.setSoLuongKho(freshThuoc.getSoLuongKho() - chiTietHoaDon.getSoLuong());
                            thuocRepository.save(freshThuoc);
                            chiTietHoaDon.setThuoc(freshThuoc);
                        }
                    } else {
                        chiTietHoaDon.setThuoc(thuoc);
                    }
                }
            }

            ChiTietHoaDon saved = chiTietHoaDonRepository.save(chiTietHoaDon);

            // Update TongTien in HoSoBenhAn
            updateBenhAnTotal(saved.getBenhAn().getMaBenhAn());

            return saved;
        }
        throw new RuntimeException("ChiTietHoaDon not found with id: " + id);
    }

    public void delete(Integer id) {
        Optional<ChiTietHoaDon> chiTiet = chiTietHoaDonRepository.findById(id);
        if (chiTiet.isPresent()) {
            Integer maBenhAn = chiTiet.get().getBenhAn().getMaBenhAn();
            chiTietHoaDonRepository.deleteById(id);

            // Update TongTien in HoSoBenhAn
            updateBenhAnTotal(maBenhAn);
        } else {
            throw new RuntimeException("ChiTietHoaDon not found with id: " + id);
        }
    }

    public List<ChiTietHoaDon> getByBenhAn(Integer maBenhAn) {
        return chiTietHoaDonRepository.findByBenhAn_MaBenhAn(maBenhAn);
    }

    private void updateBenhAnTotal(Integer maBenhAn) {
        List<ChiTietHoaDon> chiTiets = chiTietHoaDonRepository.findByBenhAn_MaBenhAn(maBenhAn);
        BigDecimal tongTien = chiTiets.stream()
                .map(ct -> ct.getThanhTien() != null ? ct.getThanhTien()
                        : ct.getGiaBan().multiply(BigDecimal.valueOf(ct.getSoLuong())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Optional<HoSoBenhAn> benhAn = hoSoBenhAnRepository.findById(maBenhAn);
        if (benhAn.isPresent()) {
            benhAn.get().setTongTien(tongTien);
            hoSoBenhAnRepository.save(benhAn.get());
        }
    }
}
