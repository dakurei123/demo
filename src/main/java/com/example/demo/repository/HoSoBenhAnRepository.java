package com.example.demo.repository;

import com.example.demo.entity.HoSoBenhAn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HoSoBenhAnRepository extends JpaRepository<HoSoBenhAn, Integer> {
    List<HoSoBenhAn> findByBenhNhan_MaNguoiDung(Integer maBenhNhan);
    List<HoSoBenhAn> findByBacSi_MaNguoiDung(Integer maBacSi);
}

