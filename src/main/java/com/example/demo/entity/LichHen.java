package com.example.demo.entity;

import com.example.demo.enums.TrangThaiLichHen;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "LichHen")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LichHen {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaLichHen")
    private Integer maLichHen;

    @ManyToOne
    @JoinColumn(name = "MaBenhNhan")
    private NguoiDung benhNhan;

    @ManyToOne
    @JoinColumn(name = "MaBacSi")
    private NguoiDung bacSi;

    @Column(name = "NgayHen", nullable = false)
    private LocalDateTime ngayHen;

    @Column(name = "LyDoKham", columnDefinition = "TEXT")
    private String lyDoKham;

    @Enumerated(EnumType.STRING)
    @Column(name = "TrangThai", length = 50)
    private TrangThaiLichHen trangThai = TrangThaiLichHen.CHO_KHAM;

    @Column(name = "MaBenhAn")
    private Integer maBenhAn;
}
