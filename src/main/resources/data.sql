-- Add Users (Admin, Doctor, Patient)
INSERT IGNORE INTO nguoi_dung (ten_dang_nhap, mat_khau, ho_ten, ma_vai_tro) VALUES 
('admin', 'admin123', 'Administrator', 'QUAN_TRI_VIEN'),
('bacsi1', '123456', 'Dr. Nguyen Van A', 'BAC_SI'),
('bacsi2', '123456', 'Dr. Tran Thi B', 'BAC_SI'),
('user1', '123456', 'Le Van C', 'BENH_NHAN'),
('user2', '123456', 'Pham Thi D', 'BENH_NHAN');

-- Add Medicines
INSERT IGNORE INTO thuoc (ma_thuoc, ten_thuoc, don_vi_tinh, gia_hien_tai, so_luong_kho) VALUES 
(1, 'Paracetamol 500mg', 'Viên', 1000, 1000),
(2, 'Amoxicillin 500mg', 'Viên', 2500, 500),
(3, 'Ibuprofen 400mg', 'Viên', 1500, 300),
(4, 'Vitamin C 500mg', 'Vuông', 2000, 200),
(5, 'Berberin', 'L lọ', 15000, 50);

-- Add Appointments
-- Appointment 1: Pending (Chờ khám) for user1 with doctor bacsi1
INSERT IGNORE INTO lich_hen (ma_lich_hen, ma_benh_nhan, ma_bac_si, ngay_hen, ly_do_kham, trang_thai) VALUES 
(1, (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'user1'), (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'bacsi1'), DATE_ADD(NOW(), INTERVAL 1 DAY), 'Dau dau sot nhe', 'CHO_KHAM');

-- Appointment 2: Completed (Đã khám) for user2 with doctor bacsi2
INSERT IGNORE INTO lich_hen (ma_lich_hen, ma_benh_nhan, ma_bac_si, ngay_hen, ly_do_kham, trang_thai) VALUES 
(2, (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'user2'), (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'bacsi2'), NOW(), 'Kiem tra suc khoe dinh ky', 'DA_KHAM');

-- Add Medical Record for the completed appointment
INSERT IGNORE INTO ho_so_benh_an (ma_benh_an, ma_benh_nhan, ma_bac_si, chuan_doan, huong_dieu_tri, tong_tien, trang_thai_thanh_toan, ngay_tao, ngay_lap) VALUES 
(1, (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'user2'), (SELECT ma_nguoi_dung FROM nguoi_dung WHERE ten_dang_nhap = 'bacsi2'), 'Khoe manh, khong sot', 'An uong dieu do', 0, 'CHUA_THANH_TOAN', NOW(), NOW());

-- Link appointment to record
UPDATE lich_hen SET ma_benh_an = 1 WHERE ma_lich_hen = 2;

