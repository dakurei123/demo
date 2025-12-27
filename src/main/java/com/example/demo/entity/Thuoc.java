package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "Thuoc")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Thuoc {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaThuoc")
    private Integer maThuoc;

    @Column(name = "TenThuoc", nullable = false, length = 200)
    private String tenThuoc;

    @Column(name = "DonViTinh", length = 50)
    private String donViTinh;

    @Column(name = "GiaHienTai", precision = 18, scale = 2)
    private BigDecimal giaHienTai;

    @Column(name = "SoLuongKho")
    private Integer soLuongKho = 0;

    @OneToMany(mappedBy = "thuoc", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<ChiTietHoaDon> chiTietHoaDons;
}

