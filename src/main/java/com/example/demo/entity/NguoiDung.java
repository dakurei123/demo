package com.example.demo.entity;

import com.example.demo.enums.VaiTro;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Table(name = "NguoiDung")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class NguoiDung {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaNguoiDung")
    private Integer maNguoiDung;

    @Column(name = "TenDangNhap", nullable = false, unique = true, length = 50)
    private String tenDangNhap;

    @Column(name = "MatKhau", nullable = true, length = 255)
    private String matKhau;

    @Column(name = "HoTen", nullable = false, length = 100)
    private String hoTen;

    @Enumerated(EnumType.STRING)
    @Column(name = "MaVaiTro", length = 50)
    private VaiTro vaiTro;

    @OneToMany(mappedBy = "benhNhan", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<LichHen> lichHensBenhNhan;

    @OneToMany(mappedBy = "bacSi", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<LichHen> lichHensBacSi;

    @OneToMany(mappedBy = "benhNhan", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<HoSoBenhAn> hoSoBenhAnsBenhNhan;

    @OneToMany(mappedBy = "bacSi", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<HoSoBenhAn> hoSoBenhAnsBacSi;
}

