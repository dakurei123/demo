package com.example.demo.entity;

import com.example.demo.enums.TrangThaiThanhToan;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "HoSoBenhAn")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HoSoBenhAn {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaBenhAn")
    private Integer maBenhAn;

    @ManyToOne
    @JoinColumn(name = "MaBenhNhan")
    private NguoiDung benhNhan;

    @ManyToOne
    @JoinColumn(name = "MaBacSi")
    private NguoiDung bacSi;

    @Column(name = "ChuanDoan", columnDefinition = "TEXT")
    private String chuanDoan;

    @Column(name = "HuongDieuTri", columnDefinition = "TEXT")
    private String huongDieuTri;

    @Column(name = "NgayTao")
    private LocalDateTime ngayTao = LocalDateTime.now();

    // Invoice fields (merged from HoaDon)
    @Column(name = "TongTien", precision = 18, scale = 2)
    private BigDecimal tongTien = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "TrangThaiThanhToan", length = 50)
    private TrangThaiThanhToan trangThaiThanhToan = TrangThaiThanhToan.CHUA_THANH_TOAN;

    @Column(name = "NgayLap")
    private LocalDateTime ngayLap = LocalDateTime.now();

    @OneToMany(mappedBy = "benhAn", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<ChiTietHoaDon> chiTietHoaDons;
}
