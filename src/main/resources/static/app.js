const API_BASE = 'http://localhost:8080/api';

// Tab Management
function showTab(tabName) {
    // Hide Welcome Screen
    const welcomeScreen = document.getElementById('welcome-screen');
    if (welcomeScreen) {
        welcomeScreen.style.display = 'none';
    }

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');

    // Activate the corresponding tab button
    const tabBtn = document.getElementById('tab-' + tabName);
    if (tabBtn) {
        tabBtn.classList.add('active');
    }

    // Reload patient and doctor dropdowns when switching to Appointment or Medical Record tab
    if (tabName === 'lichhen' || tabName === 'hosobenhan') {
        loadPatients();
        loadDoctors();
    }

    // Reload medicines when switching to Invoice Detail tab
    if (tabName === 'chitiethoadon') {
        loadMedicines();
        // If we have a selected medical record context, reload specific details
        if (currentMedicalRecordId) {
            loadInvoiceDetails(currentMedicalRecordId);
            return; // Skip default loadData
        }
    }

    loadData(tabName);
}

// Medical Record Context
let currentMedicalRecordId = null;
let currentMedicalRecordPaid = false;

async function viewMedicalRecordDetail(id) {
    try {
        const response = await fetch(`${API_BASE}/hosobenhan/${id}`);
        const record = await response.json();

        currentMedicalRecordId = id;
        currentMedicalRecordPaid = (record.trangThaiThanhToan === 'Đã thanh toán' || record.trangThaiThanhToan === 'DA_THANH_TOAN');

        // Switch to Invoice Details tab
        showTab('chitiethoadon');

        // Show Context Section
        const contextSection = document.getElementById('medical-record-context');
        contextSection.style.display = 'block';

        // Populate Context Data
        document.getElementById('context-maBenhAn').textContent = record.maBenhAn;
        const patient = record.benhNhan ? `${record.benhNhan.hoTen} (${record.benhNhan.tenDangNhap})` : 'Trống';
        const doctor = record.bacSi ? `${record.bacSi.hoTen} (${record.bacSi.tenDangNhap})` : 'Trống';

        document.getElementById('context-benhNhan').textContent = patient;
        document.getElementById('context-bacSi').textContent = doctor;
        document.getElementById('context-chuanDoan').textContent = record.chuanDoan || 'Trống';
        document.getElementById('context-huongDieuTri').textContent = record.huongDieuTri || 'Trống';
        document.getElementById('context-tongTien').textContent = record.tongTien ? record.tongTien.toLocaleString() : '0';
        document.getElementById('context-trangThai').textContent = record.trangThaiThanhToan || 'Trống';

        // Pre-fill Medical Record ID in form
        const maBenhAnInput = document.getElementById('chitiethoadon-mabenhan');
        if (maBenhAnInput) {
            maBenhAnInput.value = id;
            maBenhAnInput.readOnly = true;
            maBenhAnInput.style.backgroundColor = '#e9ecef';
        }

        // Load specific invoice details
        loadInvoiceDetails(id);

    } catch (error) {
        console.error('Lỗi khi tải chi tiết hồ sơ bệnh án:', error);
        alert('Lỗi khi tải chi tiết hồ sơ bệnh án');
    }
}

function clearMedicalRecordContext() {
    currentMedicalRecordId = null;
    currentMedicalRecordPaid = false;

    // Hide Context Section
    document.getElementById('medical-record-context').style.display = 'none';

    // Reset form input
    const maBenhAnInput = document.getElementById('chitiethoadon-mabenhan');
    if (maBenhAnInput) {
        maBenhAnInput.value = '';
        maBenhAnInput.readOnly = false;
        maBenhAnInput.style.backgroundColor = '';
    }

    // Hide Invoice Details tab and switch back to Medical Records
    document.getElementById('tab-chitiethoadon').style.display = 'none';
    showTab('hosobenhan');
}

// Refresh Medical Record Context (Total Amount, etc.)
async function refreshMedicalRecordContext(id) {
    try {
        const response = await fetch(`${API_BASE}/hosobenhan/${id}`);
        const record = await response.json();

        currentMedicalRecordPaid = (record.trangThaiThanhToan === 'Đã thanh toán' || record.trangThaiThanhToan === 'DA_THANH_TOAN');

        document.getElementById('context-tongTien').textContent = record.tongTien ? record.tongTien.toLocaleString() : '0';
        document.getElementById('context-trangThai').textContent = record.trangThaiThanhToan || 'Trống';

        // Show/Hide Add button
        const addBtn = document.getElementById('add-btn-chitiethoadon');
        if (addBtn) {
            addBtn.style.display = currentMedicalRecordPaid ? 'none' : 'block';
        }

        // Show/Hide Pay button (Only for Admin or Receptionist)
        const payBtn = document.getElementById('btn-thanh-toan');
        if (payBtn) {
            const isUnpaid = record.trangThaiThanhToan === 'Chưa thanh toán' || record.trangThaiThanhToan === 'CHUA_THANH_TOAN';
            const canPay = currentUser && (
                currentUser.vaiTro === 'QUAN_TRI_VIEN' || currentUser.vaiTro === 'Quản trị viên' ||
                currentUser.vaiTro === 'LE_TAN' || currentUser.vaiTro === 'Lễ tân'
            );

            if (isUnpaid && canPay) {
                payBtn.style.display = 'inline-block';
            } else {
                payBtn.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('Lỗi khi làm mới ngữ cảnh hồ sơ bệnh án:', error);
    }
}

async function processPayment() {
    if (!currentMedicalRecordId) return;

    if (!confirm('Xác nhận thanh toán cho hồ sơ bệnh án này?')) {
        return;
    }

    try {
        // Fetch current record first to get existing data (diagnosis, etc)
        const getRes = await fetch(`${API_BASE}/hosobenhan/${currentMedicalRecordId}`);
        const record = await getRes.json();

        // Update status
        record.trangThaiThanhToan = 'Đã thanh toán';

        const response = await fetch(`${API_BASE}/hosobenhan/${currentMedicalRecordId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(record)
        });

        if (response.ok) {
            alert('Thanh toán thành công!');
            refreshMedicalRecordContext(currentMedicalRecordId);
        } else {
            const error = await response.text();
            alert(`Lỗi thanh toán: ${error}`);
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        alert('Lỗi hệ thống khi xử lý thanh toán.');
    }
}

async function loadInvoiceDetails(medicalRecordId) {
    try {
        const response = await fetch(`${API_BASE}/chitiethoadon/benhan/${medicalRecordId}`);
        const data = await response.json();
        displayData('chitiethoadon', data);

        // Also refresh the context to ensure Total Amount is up to date
        refreshMedicalRecordContext(medicalRecordId);
    } catch (error) {
        console.error('Lỗi khi tải chi tiết hóa đơn:', error);
        document.getElementById('chitiethoadon-list').innerHTML =
            '<div class="empty-state">Lỗi khi tải chi tiết hóa đơn.</div>';
    }
}

// Load data for current tab
async function loadData(entity) {
    // If we are loading invoice details and have a context, use the specific loader
    if (entity === 'chitiethoadon' && currentMedicalRecordId) {
        loadInvoiceDetails(currentMedicalRecordId);
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${entity}`);
        let data = await response.json();

        // Filter Users for non-admins
        if (entity === 'nguoidung' && currentUser && currentUser.vaiTro !== 'QUAN_TRI_VIEN' && currentUser.vaiTro !== 'Quản trị viên') {
            // Only show BENH_NHAN
            data = data.filter(u => u.vaiTro === 'BENH_NHAN' || u.vaiTro === 'Bệnh nhân');
        }

        // Filter Appointments and Medical Records for Doctors
        if ((entity === 'lichhen' || entity === 'hosobenhan') && currentUser && (currentUser.vaiTro === 'BAC_SI' || currentUser.vaiTro === 'Bác sĩ')) {
            data = data.filter(item => item.bacSi && item.bacSi.maNguoiDung === currentUser.maNguoiDung);
        }

        // Filter Appointments and Medical Records for Patients
        if ((entity === 'lichhen' || entity === 'hosobenhan') && currentUser && (currentUser.vaiTro === 'BENH_NHAN' || currentUser.vaiTro === 'Bệnh nhân')) {
            data = data.filter(item => item.benhNhan && item.benhNhan.maNguoiDung === currentUser.maNguoiDung);
        }

        displayData(entity, data);
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        document.getElementById(`${entity}-list`).innerHTML =
            '<div class="empty-state">Lỗi khi tải dữ liệu. Vui lòng đảm bảo server đang chạy.</div>';
    }
}

// Filter list based on search input
function filterList(entity) {
    const filterInput = document.getElementById(`${entity}-filter`);
    const filterValue = filterInput ? filterInput.value.toLowerCase() : '';
    const listDiv = document.getElementById(`${entity}-list`);
    const items = listDiv.querySelectorAll('.item-card');

    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(filterValue)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });

    // Show empty state if no items are visible
    const visibleItems = Array.from(items).filter(item => item.style.display !== 'none');
    if (visibleItems.length === 0 && filterValue !== '') {
        const emptyState = listDiv.querySelector('.filter-empty-state');
        if (!emptyState) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'filter-empty-state empty-state';
            emptyDiv.textContent = 'Không tìm thấy kết quả';
            listDiv.appendChild(emptyDiv);
        }
    } else {
        const emptyState = listDiv.querySelector('.filter-empty-state');
        if (emptyState) {
            emptyState.remove();
        }
    }
}

// Display data in list
function displayData(entity, items) {
    const listDiv = document.getElementById(`${entity}-list`);

    if (!items || items.length === 0) {
        listDiv.innerHTML = '<div class="empty-state">Không tìm thấy mục nào</div>';
        return;
    }

    listDiv.innerHTML = items.map(item => createItemCard(entity, item)).join('');
}

// Create item card HTML
function createItemCard(entity, item) {
    let html = '<div class="item-card">';

    // Custom display for Invoice Details
    if (entity === 'chitiethoadon') {
        const medicineName = item.thuoc ? item.thuoc.tenThuoc : 'Không xác định';
        const unit = item.thuoc ? item.thuoc.donViTinh : '-';
        const quantity = item.soLuong || 0;
        const unitPrice = item.giaBan || 0;
        const totalPrice = item.thanhTien !== null ? item.thanhTien : (quantity * unitPrice);

        // Don't show ID, show Medicine info
        html += `<h4>${medicineName}</h4>`;
        html += `<p><strong>Đơn vị:</strong> ${unit}</p>`;
        html += `<p><strong>Số lượng:</strong> ${quantity}</p>`;
        html += `<p><strong>Đơn giá:</strong> ${unitPrice.toLocaleString()}</p>`;
        html += `<p><strong>Thành tiền:</strong> ${totalPrice.toLocaleString()}</p>`;
        if (item.lieuDung) {
            html += `<p><strong>Liều dùng:</strong> ${item.lieuDung}</p>`;
        }
    } else if (entity === 'lichhen') {
        // Custom display for Appointments
        const patient = item.benhNhan ? `${item.benhNhan.maNguoiDung} - ${item.benhNhan.hoTen}` : 'Trống';
        const patientUser = item.benhNhan ? `(${item.benhNhan.tenDangNhap})` : '';
        const doctor = item.bacSi ? `${item.bacSi.maNguoiDung} - ${item.bacSi.hoTen}` : 'Trống';
        const doctorUser = item.bacSi ? `(${item.bacSi.tenDangNhap})` : '';

        html += `<h4>${item.ngayHen ? new Date(item.ngayHen).toLocaleString() : 'Trống'}</h4>`;
        html += `<p><strong>ID:</strong> ${item.maLichHen}</p>`;
        html += `<p><strong>Bệnh nhân:</strong> ${patient} ${patientUser}</p>`;
        html += `<p><strong>Bác sĩ:</strong> ${doctor} ${doctorUser}</p>`;
        html += `<p><strong>Lý do:</strong> ${item.lyDoKham || ''}</p>`;
        html += `<p><strong>Trạng thái:</strong> ${item.trangThai || ''}</p>`;
    } else if (entity === 'hosobenhan') {
        // Custom display for Medical Records
        const patient = item.benhNhan ? `${item.benhNhan.maNguoiDung} - ${item.benhNhan.hoTen}` : 'Trống';
        const patientUser = item.benhNhan ? `(${item.benhNhan.tenDangNhap})` : '';
        const doctor = item.bacSi ? `${item.bacSi.maNguoiDung} - ${item.bacSi.hoTen}` : 'Trống';
        const doctorUser = item.bacSi ? `(${item.bacSi.tenDangNhap})` : '';

        html += `<h4>Hồ sơ #${item.maBenhAn}</h4>`;
        html += `<p><strong>Bệnh nhân:</strong> ${patient} ${patientUser}</p>`;
        html += `<p><strong>Bác sĩ:</strong> ${doctor} ${doctorUser}</p>`;
        html += `<p><strong>Chẩn đoán:</strong> ${item.chuanDoan || ''}</p>`;
        html += `<p><strong>Hướng điều trị:</strong> ${item.huongDieuTri || ''}</p>`;
        html += `<p><strong>Tổng tiền:</strong> ${item.tongTien ? item.tongTien.toLocaleString() : '0'}</p>`;
        html += `<p><strong>Trạng thái:</strong> ${item.trangThaiThanhToan || ''}</p>`;
    } else {
        // Generic display for other entities (Users, Medicines)
        // Mappings for field names
        const fieldLabels = {
            'tenThuoc': 'Tên thuốc',
            'donViTinh': 'Đơn vị tính',
            'giaHienTai': 'Giá hiện tại',
            'soLuongKho': 'Số lượng kho',
            'hoTen': 'Họ tên',
            'tenDangNhap': 'Tên đăng nhập',
            'vaiTro': 'Vai trò'
        };

        const fields = Object.keys(item).filter(key =>
            !key.includes('List') && key !== 'matKhau' && typeof item[key] !== 'object'
        );

        html += `<h4>ID: ${item[Object.keys(item)[0]] || 'Trống'}</h4>`;

        fields.slice(1, 6).forEach(key => {
            if (item[key] !== null && item[key] !== undefined) {
                // Use mapped label or auto-generate
                const label = fieldLabels[key] || key.replace(/([A-Z])/g, ' $1').trim().replace(/^\w/, c => c.toUpperCase());
                html += `<p><strong>${label}:</strong> ${item[key]}</p>`;
            }
        });
    }

    html += '<div class="item-actions">';
    if (entity === 'hosobenhan') {
        html += `<button class="btn-view" onclick="viewMedicalRecordDetail(${item[Object.keys(item)[0]]})" style="background: #2196F3; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-right: 5px; cursor: pointer;">Chi tiết dịch vụ & thuốc sử dụng</button>`;
    }

    const id = item[Object.keys(item)[0]];

    if (entity === 'lichhen') {
        if (item.trangThai === 'Chờ khám') {
            // Show Complete, Cancel, Edit (No Delete)
            const canComplete = currentUser && (
                currentUser.vaiTro === 'QUAN_TRI_VIEN' || currentUser.vaiTro === 'Quản trị viên' ||
                currentUser.vaiTro === 'BAC_SI' || currentUser.vaiTro === 'Bác sĩ' ||
                currentUser.vaiTro === 'LE_TAN' || currentUser.vaiTro === 'Lễ tân'
            );

            if (canComplete) {
                html += `<button class="btn-complete" onclick="completeAppointment(${id})" style="background-color: #4CAF50; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-right: 5px; cursor: pointer;">Đã khám</button>`;
            }
            html += `<button class="btn-cancel" onclick="cancelAppointment(${id})" style="background-color: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-right: 5px; cursor: pointer;">Hủy</button>`;
            html += `<button class="btn-edit" onclick="editItem('${entity}', ${id})">Sửa</button>`;
        } else if (item.trangThai === 'Đã khám') {
            // Show ONLY View Medical Record
            if (item.maBenhAn) {
                html += `<button class="btn-view-record" onclick="viewMedicalRecordDetail(${item.maBenhAn})" style="background-color: #2196F3; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">Xem hồ sơ bệnh án</button>`;
            } else {
                html += `<span style="color: grey; font-style: italic;">Đã liên kết hồ sơ (Thiếu ID)</span>`;
            }
        } else if (item.trangThai === 'Hủy') {
            // Show nothing or status text
            html += `<span style="color: #f44336; font-style: italic;">Đã hủy</span>`;
        } else {
            // For others: Show Edit
            html += `<button class="btn-edit" onclick="editItem('${entity}', ${id})">Sửa</button>`;
        }
    } else {
        // Generic actions for other entities (including hosobenhan edit/delete)
        if (entity === 'hosobenhan') {
            // No delete allowed for Medical Records for anyone
            const isPaid = item.trangThaiThanhToan === 'Đã thanh toán' || item.trangThaiThanhToan === 'DA_THANH_TOAN';
            if (currentUser && (currentUser.vaiTro === 'BENH_NHAN' || currentUser.vaiTro === 'Bệnh nhân' || currentUser.vaiTro === 'LE_TAN' || currentUser.vaiTro === 'Lễ tân' || isPaid)) {
                // View only or if paid
            } else {
                html += `<button class="btn-edit" onclick="editItem('${entity}', ${id})">Sửa</button>`;
            }
        } else {
            if (entity === 'chitiethoadon' && currentMedicalRecordPaid) {
                // No Edit/Delete for paid records
            } else {
                html += `<button class="btn-edit" onclick="editItem('${entity}', ${id})">Sửa</button>`;
                html += `<button class="btn-delete" onclick="deleteItem('${entity}', ${id})">Xóa</button>`;
            }
        }
    }

    html += '</div></div>';

    return html;
}

// Roles are now hardcoded in HTML dropdown, no need to load from API

// Form submission handlers
document.addEventListener('DOMContentLoaded', () => {
    // showTab('nguoidung'); // REMOVED: Don't show User tab by default
    // We now have a welcome screen visible by default in HTML
    const entities = ['nguoidung', 'thuoc', 'lichhen', 'hosobenhan', 'chitiethoadon'];

    entities.forEach(entity => {
        const form = document.getElementById(`${entity}-form`);
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveItem(entity);
            });
        }
    });

    // Initialize password requirement based on initial role selection
    togglePasswordRequired();

    // Load patients for appointment dropdown
    loadPatients();

    // Load doctors for appointment dropdown
    loadDoctors();

    // Initialize patient search
    initializePatientSearch();

    // Initialize doctor search
    initializeDoctorSearch();

    // Initialize Medical Record patient search
    initializeMedicalRecordPatientSearch();

    // Initialize Medical Record doctor search
    initializeMedicalRecordDoctorSearch();

    // Load medicines for invoice detail dropdown
    loadMedicines();

    // Initialize medicine search
    initializeMedicineSearch();

    // Load initial data
    loadData('nguoidung');
});

// Field name mapping: HTML form field (kebab-case) -> Java entity field (camelCase)
const fieldMapping = {
    'nguoidung': {
        'tendangnhap': 'tenDangNhap',
        'matkhau': 'matKhau',
        'hoten': 'hoTen',
        'mavaitro': 'vaiTro'
    },
    'thuoc': {
        'tenthuoc': 'tenThuoc',
        'donvitinh': 'donViTinh',
        'giahientai': 'giaHienTai',
        'soluongkho': 'soLuongKho'
    },
    'lichhen': {
        'mabenhnhan': 'maBenhNhan',
        'mabacsi': 'maBacSi',
        'ngayhen': 'ngayHen',
        'lydo': 'lyDoKham',
        'trangthai': 'trangThai'
    },
    'hosobenhan': {
        'mabenhnhan': 'maBenhNhan',
        'mabacsi': 'maBacSi',
        'chuandoan': 'chuanDoan',
        'huongdieutri': 'huongDieuTri',
        'tongtien': 'tongTien',
        'trangthai': 'trangThaiThanhToan'
    },
    'chitiethoadon': {
        'mabenhan': 'maBenhAn',
        'mathuoc': 'maThuoc',
        'soluong': 'soLuong',
        'giaban': 'giaBan',
        'lieudung': 'lieuDung',
        'thanhtien': 'thanhTien'
    }
};

// Convert kebab-case to camelCase
function toCamelCase(str) {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
}

// Save item (Create or Update)
async function saveItem(entity) {
    const form = document.getElementById(`${entity}-form`);
    const idInput = document.getElementById(`${entity}-id`);
    const id = idInput.value;

    const data = {};
    const mapping = fieldMapping[entity] || {};

    form.querySelectorAll('input, textarea, select').forEach(input => {
        // Skip inputs that are search fields or the ID field
        if (input.id && input.id.startsWith(entity) &&
            input.id !== `${entity}-id` &&
            !input.id.endsWith('-search')) {
            const field = input.id.replace(`${entity}-`, '');
            // Use mapping if available, otherwise convert to camelCase
            const javaField = mapping[field] || toCamelCase(field);

            let value = null;
            if (input.tagName === 'SELECT') {
                // For status dropdowns, use the string value (display name)
                // For ID dropdowns (like roles), parse as integer
                if (input.id.includes('mabenhnhan') ||
                    input.id.includes('mabacsi') || input.id.includes('mabenhan') ||
                    input.id.includes('mathuoc')) {
                    value = input.value ? parseInt(input.value) : null;

                    // Fallback: If select value is empty, try to parse ID from the search input
                    // (Format: "ID - Name ...")
                    if (!value) {
                        const searchInput = document.getElementById(`${input.id}-search`);
                        if (searchInput && searchInput.value) {
                            const match = searchInput.value.match(/^(\d+)\s*-\s*/);
                            if (match) {
                                value = parseInt(match[1]);
                            }
                        }
                    }
                } else {
                    // Status dropdowns - use string value
                    value = input.value || null;
                }
            } else if (input.type === 'number') {
                value = input.value ? (input.step && parseFloat(input.step) < 1 ? parseFloat(input.value) : parseInt(input.value)) : null;
            } else if (input.type === 'datetime-local') {
                value = input.value ? new Date(input.value).toISOString() : null;
            } else if (input.value && input.value.trim() !== '') {
                value = input.value.trim();
            }

            // Special handling for password field - allow empty for Bệnh nhân
            if (javaField === 'matKhau') {
                const roleSelect = document.getElementById('nguoidung-mavaitro');
                if (roleSelect && roleSelect.value === 'Bệnh nhân' && (!value || value === '')) {
                    // Allow null/empty password for Bệnh nhân
                    data[javaField] = null;
                } else if (value && value !== '') {
                    data[javaField] = value;
                }
            } else if (value !== null && value !== '') {
                data[javaField] = value;
            }
        }
    });
    console.log(data);
    // Handle enum values - vaiTro is now an enum, not a nested object
    // The value is already set correctly from the dropdown
    if (entity === 'lichhen') {
        if (data.maBenhNhan) {
            data.benhNhan = { maNguoiDung: data.maBenhNhan };
            delete data.maBenhNhan;
        }
        if (data.maBacSi) {
            data.bacSi = { maNguoiDung: data.maBacSi };
            delete data.maBacSi;
        }
    }
    if (entity === 'hosobenhan') {
        if (data.maBenhNhan) {
            data.benhNhan = { maNguoiDung: data.maBenhNhan };
            delete data.maBenhNhan;
        }
        if (data.maBacSi) {
            data.bacSi = { maNguoiDung: data.maBacSi };
            delete data.maBacSi;
        }
    }
    if (entity === 'chitiethoadon') {
        if (data.maBenhAn) {
            data.benhAn = { maBenhAn: data.maBenhAn };
            delete data.maBenhAn;
        }
        if (data.maThuoc) {
            data.thuoc = { maThuoc: data.maThuoc };
            delete data.maThuoc;
        }
    }

    try {
        const url = `${API_BASE}/${entity}${id ? `/${id}` : ''}`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        // Debug: Log the data being sent
        console.log(`Sending ${method} request to ${url}:`, JSON.stringify(data, null, 2));

        if (response.ok) {
            alert(id ? 'Cập nhật thành công!' : 'Tạo mới thành công!');
            resetForm(entity);
            loadData(entity);

            // If in Invoice Detail tab and have a context, refresh it
            if (entity === 'chitiethoadon' && currentMedicalRecordId) {
                refreshMedicalRecordContext(currentMedicalRecordId);
            }
        } else {
            const error = await response.text();
            alert(`Lỗi: ${error}`);
        }
    } catch (error) {
        console.error('Lỗi khi lưu mục:', error);
        alert('Lỗi khi lưu mục. Vui lòng kiểm tra console.');
    }
}

// Reverse mapping: Java entity field (camelCase) -> HTML form field (kebab-case)
function getFormFieldName(entity, javaField) {
    const mapping = fieldMapping[entity] || {};
    // Find the HTML field name from mapping
    for (const [htmlField, javaFieldName] of Object.entries(mapping)) {
        if (javaFieldName === javaField) {
            return htmlField;
        }
    }
    // If not in mapping, convert camelCase to kebab-case
    return javaField.replace(/([A-Z])/g, '-$1').toLowerCase();
}

// Edit item
async function editItem(entity, id) {
    try {
        const response = await fetch(`${API_BASE}/${entity}/${id}`);
        const item = await response.json();

        // Fill form with item data
        Object.keys(item).forEach(key => {
            // Skip ignored fields and lists
            // Skip password field - don't populate it for security
            if (key.includes('List') || key === 'matKhau') {
                return;
            }

            if (typeof item[key] === 'object' && item[key] !== null && !Array.isArray(item[key])) {
                // Handle nested objects (relationships)
                if (typeof item[key] === 'object' && item[key] !== null && !Array.isArray(item[key])) {
                    const nestedKey = Object.keys(item[key])[0];
                    const nestedValue = item[key][nestedKey];
                    // Map relationship fields
                    if (key === 'benhNhan' && nestedKey === 'maNguoiDung') {
                        const input = document.getElementById(`${entity}-mabenhnhan`);
                        if (input) {
                            input.value = nestedValue;
                            // Also populate the search input
                            const searchInput = document.getElementById(`${entity}-mabenhnhan-search`);
                            if (searchInput && item[key].hoTen) {
                                searchInput.value = `${item[key].maNguoiDung} - ${item[key].hoTen}`;
                            }
                        }
                    } else if (key === 'bacSi' && nestedKey === 'maNguoiDung') {
                        const input = document.getElementById(`${entity}-mabacsi`);
                        if (input) {
                            input.value = nestedValue;
                            // Also populate the search input
                            const searchInput = document.getElementById(`${entity}-mabacsi-search`);
                            if (searchInput && item[key].hoTen) {
                                searchInput.value = `${item[key].maNguoiDung} - ${item[key].hoTen}`;
                            }
                        }
                    } else if (key === 'benhAn' && nestedKey === 'maBenhAn') {
                        const input = document.getElementById(`${entity}-mabenhan`);
                        if (input) input.value = nestedValue;
                    } else if (key === 'thuoc' && nestedKey === 'maThuoc') {
                        const input = document.getElementById(`${entity}-mathuoc`);
                        if (input) {
                            input.value = nestedValue;
                            // Also populate the search input
                            const searchInput = document.getElementById(`${entity}-mathuoc-search`);
                            if (searchInput && item[key].tenThuoc) {
                                searchInput.value = `${item[key].maThuoc} - ${item[key].tenThuoc} (${item[key].donViTinh}) - SL: ${item[key].soLuongKho}`;
                            }

                            // For invoice details, valid attributes for quantity and price calculation
                            if (entity === 'chitiethoadon') {
                                const quantityInput = document.getElementById('chitiethoadon-soluong');
                                const unitPriceInput = document.getElementById('chitiethoadon-giaban');
                                const totalPriceInput = document.getElementById('chitiethoadon-thanhtien');

                                if (quantityInput) {
                                    // Use soLuongKho from the medicine object
                                    const stock = item[key].soLuongKho || 0;
                                    const price = item[key].giaHienTai || 0;

                                    quantityInput.max = stock;
                                    quantityInput.dataset.unitPrice = price;
                                    quantityInput.placeholder = `Số lượng (Tối đa: ${stock})`;
                                }

                                // Ensure Total Price is displayed (it might be null if created before field added)
                                if (totalPriceInput && !totalPriceInput.value) {
                                    const qty = item.soLuong || 0;
                                    const price = item.giaBan || 0; // giaBan here is Unit Price from the item record
                                    totalPriceInput.value = (item.thanhTien != null ? item.thanhTien : (qty * price));
                                }
                            }
                        }
                    }
                }
                return;
            }

            const htmlField = getFormFieldName(entity, key);
            const input = document.getElementById(`${entity}-${htmlField}`);
            if (input) {
                if (input.tagName === 'SELECT') {
                    input.value = item[key] || '';
                } else if (input.type === 'datetime-local' && item[key]) {
                    const date = new Date(item[key]);
                    input.value = date.toISOString().slice(0, 16);
                } else {
                    input.value = item[key] || '';
                }
            }
        });

        // Set ID for update
        const idInput = document.getElementById(`${entity}-id`);
        if (idInput) {
            idInput.value = id;
        }

        // Update password requirement based on role when editing
        if (entity === 'nguoidung') {
            togglePasswordRequired();
        }

        // Show the form section if it's hidden
        const formSection = document.getElementById(`${entity}-form-section`);
        if (formSection && formSection.style.display === 'none') {
            formSection.style.display = 'block';
        }

        // Scroll to form
        document.querySelector(`#${entity} .form-section`).scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Lỗi khi tải mục:', error);
        alert('Lỗi khi tải mục để sửa.');
    }
}

// Cancel Appointment
async function cancelAppointment(id) {
    if (!confirm('Bạn có chắc chắn muốn hủy lịch hẹn này không?')) return;

    try {
        // Get current appointment to preserve other fields
        const getResponse = await fetch(`${API_BASE}/lichhen/${id}`);
        const appointment = await getResponse.json();

        // Update status
        appointment.trangThai = 'Hủy';

        const response = await fetch(`${API_BASE}/lichhen/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appointment)
        });

        if (response.ok) {
            alert('Hủy lịch hẹn thành công!');
            loadData('lichhen');
        } else {
            alert('Lỗi khi hủy lịch hẹn.');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        alert('Lỗi khi hủy lịch hẹn.');
    }
}

// Complete Appointment (Đã khám) - Create Medical Record
async function completeAppointment(id) {
    try {
        // 1. Get Appointment Details
        const getResponse = await fetch(`${API_BASE}/lichhen/${id}`);
        const appointment = await getResponse.json();

        if (!appointment.benhNhan || !appointment.bacSi) {
            alert('Lịch hẹn thiếu thông tin Bệnh nhân hoặc Bác sĩ.');
            return;
        }

        // 2. Create New Medical Record
        const newRecord = {
            benhNhan: appointment.benhNhan,
            bacSi: appointment.bacSi,
            chuanDoan: '',
            huongDieuTri: '',
            trangThaiThanhToan: 'Chưa thanh toán'
        };

        const createResponse = await fetch(`${API_BASE}/hosobenhan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newRecord)
        });

        if (!createResponse.ok) {
            alert('Failed to create Medical Record.');
            return;
        }

        const createdRecord = await createResponse.json();

        // 3. Update Appointment Status and Link Medical Record
        appointment.trangThai = 'Đã khám';
        appointment.maBenhAn = createdRecord.maBenhAn;

        await fetch(`${API_BASE}/lichhen/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appointment)
        });

        // 4. Switch Tab and Edit Record
        showTab('hosobenhan');

        // Timeout to ensure tab switch and list load (though showTab loads data async, editItem fetches its own data)
        // Just call editItem directly, it fetches by ID
        // Note: We might want to wait a split second for the UI to settle or just call it.
        // Since loadData is async in showTab, the list might replace the edit form if we are not careful?
        // Actually editItem fills the form. loadData refreshes the list below it. They are independent.
        setTimeout(() => {
            editItem('hosobenhan', createdRecord.maBenhAn);
            alert(`Medical Record #${createdRecord.maBenhAn} created. Please fill in details.`);
        }, 500);

    } catch (error) {
        console.error('Error completing appointment:', error);
        alert('Error processing completion.');
    }
}

// Delete item
async function deleteItem(entity, id) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${entity}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Deleted successfully!');
            loadData(entity);

            // If in Invoice Detail tab and have a context, refresh it
            if (entity === 'chitiethoadon' && currentMedicalRecordId) {
                refreshMedicalRecordContext(currentMedicalRecordId);
            }
        } else {
            alert('Error deleting item.');
        }
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item.');
    }
}

// Toggle form visibility
function toggleForm(entity) {
    const formSection = document.getElementById(`${entity}-form-section`);
    if (formSection) {
        if (formSection.style.display === 'none' || formSection.style.display === '') {
            resetForm(entity);
            formSection.style.display = 'block';

            // Restriction for User Form
            if (entity === 'nguoidung') {
                const roleSelect = document.getElementById('nguoidung-mavaitro');
                if (roleSelect) {
                    if (currentUser && currentUser.vaiTro !== 'QUAN_TRI_VIEN' && currentUser.vaiTro !== 'Quản trị viên') {
                        // Non-admin: Lock to Patient
                        // Try setting both Enum and Display Name to be safe, ideally options utilize one system.
                        // Assuming dropdown values are matching what's used.
                        // If values are 'QUAN_TRI_VIEN', 'BENH_NHAN' etc.
                        roleSelect.value = 'BENH_NHAN';
                        // If that didn't work (maybe values are display names), try 'Bệnh nhân'
                        if (!roleSelect.value) roleSelect.value = 'Bệnh nhân';

                        roleSelect.disabled = true;
                    } else {
                        roleSelect.disabled = false;
                    }
                    togglePasswordRequired(); // ensure logic runs
                }
            }
            // Scroll to form
            formSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            formSection.style.display = 'none';
        }
    }
}

// Toggle password required based on role
function togglePasswordRequired() {
    const roleSelect = document.getElementById('nguoidung-mavaitro');
    const passwordInput = document.getElementById('nguoidung-matkhau');

    if (roleSelect && passwordInput) {
        if (roleSelect.value === 'Bệnh nhân') {
            passwordInput.removeAttribute('required');
            passwordInput.placeholder = 'Password (Optional for Bệnh nhân)';
        } else {
            passwordInput.setAttribute('required', 'required');
            passwordInput.placeholder = 'Password';
        }
    }
}

// Reset form
function resetForm(entity) {
    const form = document.getElementById(`${entity}-form`);
    form.reset();
    const idInput = document.getElementById(`${entity}-id`);
    if (idInput) {
        idInput.value = '';
    }

    // Reset password requirement when form is reset
    if (entity === 'nguoidung') {
        togglePasswordRequired();
    }

    // Reset patient search if resetting appointment form
    if (entity === 'lichhen') {
        const patientSearchInput = document.getElementById('lichhen-mabenhnhan-search');
        const patientSelectElement = document.getElementById('lichhen-mabenhnhan');

        if (currentUser && (currentUser.vaiTro === 'BENH_NHAN' || currentUser.vaiTro === 'Bệnh nhân')) {
            // Restore patient info for patients
            if (patientSearchInput) patientSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
            if (patientSelectElement) patientSelectElement.value = currentUser.maNguoiDung;
        } else {
            // Clear for others
            if (patientSearchInput) patientSearchInput.value = '';
            if (patientSelectElement) {
                patientSelectElement.style.display = 'none';
                patientSelectElement.value = '';
            }
        }

        const doctorSearchInput = document.getElementById('lichhen-mabacsi-search');
        const doctorSelectElement = document.getElementById('lichhen-mabacsi');

        if (currentUser && (currentUser.vaiTro === 'BAC_SI' || currentUser.vaiTro === 'Bác sĩ')) {
            // Restore doctor info for doctors
            if (doctorSearchInput) doctorSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
            if (doctorSelectElement) doctorSelectElement.value = currentUser.maNguoiDung;
        } else {
            // Clear for others
            if (doctorSearchInput) doctorSearchInput.value = '';
            if (doctorSelectElement) {
                doctorSelectElement.style.display = 'none';
                doctorSelectElement.value = '';
            }
        }
    }

    // Reset patient and doctor search if resetting medical record form
    if (entity === 'hosobenhan') {
        const patientSearchInput = document.getElementById('hosobenhan-mabenhnhan-search');
        const patientSelectElement = document.getElementById('hosobenhan-mabenhnhan');
        if (patientSearchInput) patientSearchInput.value = '';
        if (patientSelectElement) {
            patientSelectElement.style.display = 'none';
            patientSelectElement.value = '';
        }

        const doctorSearchInput = document.getElementById('hosobenhan-mabacsi-search');
        const doctorSelectElement = document.getElementById('hosobenhan-mabacsi');

        if (currentUser && (currentUser.vaiTro === 'BAC_SI' || currentUser.vaiTro === 'Bác sĩ')) {
            // Restore doctor info for doctors
            if (doctorSearchInput) doctorSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
            if (doctorSelectElement) doctorSelectElement.value = currentUser.maNguoiDung;
        } else {
            // Clear for others
            if (doctorSearchInput) doctorSearchInput.value = '';
            if (doctorSelectElement) {
                doctorSelectElement.style.display = 'none';
                doctorSelectElement.value = '';
            }
        }
    }

    // Reset medicine search if resetting invoice detail form
    if (entity === 'chitiethoadon') {
        const medicineSearchInput = document.getElementById('chitiethoadon-mathuoc-search');
        const medicineSelectElement = document.getElementById('chitiethoadon-mathuoc');
        if (medicineSearchInput) medicineSearchInput.value = '';
        if (medicineSelectElement) {
            medicineSelectElement.style.display = 'none';
            medicineSelectElement.value = '';
        }

        // Reset quantity input limits
        const quantityInput = document.getElementById('chitiethoadon-soluong');
        if (quantityInput) {
            quantityInput.removeAttribute('max');
            delete quantityInput.dataset.unitPrice;
            quantityInput.placeholder = 'Quantity';
        }

        // Reset Total Price
        const totalPriceInput = document.getElementById('chitiethoadon-thanhtien');
        if (totalPriceInput) {
            totalPriceInput.value = '';
        }

        // If in Medical Record View Detail mode, restore the ID
        if (currentMedicalRecordId) {
            const maBenhAnInput = document.getElementById('chitiethoadon-mabenhan');
            if (maBenhAnInput) {
                maBenhAnInput.value = currentMedicalRecordId;
            }
        }
    }
}

// Patient dropdown functionality
let allPatients = [];

async function loadPatients() {
    try {
        const response = await fetch(`${API_BASE}/nguoidung`);
        const users = await response.json();

        // Filter only patients (Bệnh nhân role)
        allPatients = users.filter(user => user.vaiTro === 'Bệnh nhân');

        try {
            currentUser = JSON.parse(localStorage.getItem('user'));
        } catch (e) {
            console.error('Error parsing user data', e);
        }

        // Apply Role Permissions
        function applyRolePermissions() {
            if (!currentUser || !currentUser.vaiTro) return;

            const role = currentUser.vaiTro; // Assuming this is the Enum constant name e.g. 'BENH_NHAN' or 'BAC_SI'
            // Note: If backend returns display name key (e.g. 'Bệnh nhân'), we might need to adjust.
            // Based on previous issues, likely using Enum names now in DB, but AuthController returns user object.

            // Let's console log to debug during dev if needed
            console.log('Current Role:', role);

            const tabNguoiDung = document.getElementById('tab-nguoidung');
            const tabThuoc = document.getElementById('tab-thuoc');
            const welcomeThuoc = document.getElementById('welcome-thuoc');
            const addBtnHoSoBenhAn = document.getElementById('add-btn-hosobenhan');
            const addBtnChiTietHoaDon = document.getElementById('add-btn-chitiethoadon');

            if (tabNguoiDung) tabNguoiDung.style.display = 'inline-block';
            if (tabThuoc) tabThuoc.style.display = 'inline-block';
            if (welcomeThuoc) welcomeThuoc.style.display = 'block';
            if (addBtnHoSoBenhAn) addBtnHoSoBenhAn.style.display = 'block';
            if (addBtnChiTietHoaDon) addBtnChiTietHoaDon.style.display = 'block';

            if (role === 'BENH_NHAN' || role === 'Bệnh nhân') {
                if (tabNguoiDung) tabNguoiDung.style.display = 'none';
                if (tabThuoc) tabThuoc.style.display = 'none';
                if (welcomeThuoc) welcomeThuoc.style.display = 'none';
                if (addBtnHoSoBenhAn) addBtnHoSoBenhAn.style.display = 'none';
                if (addBtnChiTietHoaDon) addBtnChiTietHoaDon.style.display = 'none';

                // Pre-fill and disable patient search in Appointment tab
                const patientSearchInput = document.getElementById('lichhen-mabenhnhan-search');
                const patientSelectElement = document.getElementById('lichhen-mabenhnhan');
                if (patientSearchInput && patientSelectElement) {
                    patientSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
                    patientSearchInput.readOnly = true;
                    patientSearchInput.style.backgroundColor = '#e9ecef';
                    patientSelectElement.value = currentUser.maNguoiDung;
                }
            } else if (role === 'BAC_SI' || role === 'Bác sĩ') {
                if (tabNguoiDung) tabNguoiDung.style.display = 'none';

                // Pre-fill and disable doctor search in Appointment tab
                const appointmentDoctorSearchInput = document.getElementById('lichhen-mabacsi-search');
                const appointmentDoctorSelectElement = document.getElementById('lichhen-mabacsi');
                if (appointmentDoctorSearchInput && appointmentDoctorSelectElement) {
                    appointmentDoctorSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
                    appointmentDoctorSearchInput.readOnly = true;
                    appointmentDoctorSearchInput.style.backgroundColor = '#e9ecef';
                    appointmentDoctorSelectElement.value = currentUser.maNguoiDung;
                }

                // Pre-fill and disable doctor search in Medical Record tab
                const recordDoctorSearchInput = document.getElementById('hosobenhan-mabacsi-search');
                const recordDoctorSelectElement = document.getElementById('hosobenhan-mabacsi');
                if (recordDoctorSearchInput && recordDoctorSelectElement) {
                    recordDoctorSearchInput.value = `${currentUser.maNguoiDung} - ${currentUser.hoTen}`;
                    recordDoctorSearchInput.readOnly = true;
                    recordDoctorSearchInput.style.backgroundColor = '#e9ecef';
                    recordDoctorSelectElement.value = currentUser.maNguoiDung;
                }
            } else if (role === 'LE_TAN' || role === 'Lễ tân') {
                if (addBtnChiTietHoaDon) addBtnChiTietHoaDon.style.display = 'none';

                // Hide Diagnosis and Treatment for Receptionists
                const recordChuanDoan = document.getElementById('hosobenhan-chuandoan');
                const recordHuongDieuTri = document.getElementById('hosobenhan-huongdieutri');
                if (recordChuanDoan) recordChuanDoan.style.display = 'none';
                if (recordHuongDieuTri) recordHuongDieuTri.style.display = 'none';
            }
        }

        // Call on load
        applyRolePermissions();

        populatePatientDropdown(allPatients);
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

function populatePatientDropdown(patients) {
    const selectElement = document.getElementById('lichhen-mabenhnhan');
    if (!selectElement) return;

    // Clear existing options except the first one
    selectElement.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.maNguoiDung;
        option.textContent = `${patient.maNguoiDung} - ${patient.hoTen}`;
        option.dataset.username = patient.tenDangNhap || '';
        option.dataset.fullname = patient.hoTen || '';
        selectElement.appendChild(option);
    });
}

function initializePatientSearch() {
    const searchInput = document.getElementById('lichhen-mabenhnhan-search');
    const selectElement = document.getElementById('lichhen-mabenhnhan');

    if (!searchInput || !selectElement) return;

    // Show dropdown when search input is focused
    searchInput.addEventListener('focus', () => {
        selectElement.style.display = 'block';
        filterPatients(searchInput.value);
    });

    // Filter patients as user types
    searchInput.addEventListener('input', (e) => {
        filterPatients(e.target.value);
        selectElement.style.display = 'block';
    });

    // Handle patient selection
    selectElement.addEventListener('change', () => {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        if (selectedOption.value) {
            searchInput.value = selectedOption.textContent;
            selectElement.style.display = 'none';
        }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !selectElement.contains(e.target)) {
            selectElement.style.display = 'none';
        }
    });
}

function filterPatients(searchTerm) {
    const selectElement = document.getElementById('lichhen-mabenhnhan');
    if (!selectElement) return;

    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        // Show all patients if search is empty
        populatePatientDropdown(allPatients);
        return;
    }

    // Filter patients by ID, username, fullname, or combined "ID - Fullname"
    const filtered = allPatients.filter(patient => {
        const id = patient.maNguoiDung.toString();
        const username = (patient.tenDangNhap || '').toLowerCase();
        const fullname = (patient.hoTen || '').toLowerCase();
        const combined = `${id} - ${fullname}`;

        return id.includes(term) ||
            username.includes(term) ||
            fullname.includes(term) ||
            combined.includes(term);
    });

    populatePatientDropdown(filtered);
}

// Doctor dropdown functionality
let allDoctors = [];

async function loadDoctors() {
    try {
        const response = await fetch(`${API_BASE}/nguoidung`);
        const users = await response.json();

        // Filter only doctors (Bác sĩ role)
        allDoctors = users.filter(user => user.vaiTro === 'Bác sĩ');

        populateDoctorDropdown(allDoctors);
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

function populateDoctorDropdown(doctors) {
    const selectElement = document.getElementById('lichhen-mabacsi');
    if (!selectElement) return;

    // Clear existing options except the first one
    selectElement.innerHTML = '<option value="">Select Doctor</option>';

    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.maNguoiDung;
        option.textContent = `${doctor.maNguoiDung} - ${doctor.hoTen}`;
        option.dataset.username = doctor.tenDangNhap || '';
        option.dataset.fullname = doctor.hoTen || '';
        selectElement.appendChild(option);
    });
}

function initializeDoctorSearch() {
    const searchInput = document.getElementById('lichhen-mabacsi-search');
    const selectElement = document.getElementById('lichhen-mabacsi');

    if (!searchInput || !selectElement) return;

    // Show dropdown when search input is focused
    searchInput.addEventListener('focus', () => {
        selectElement.style.display = 'block';
        filterDoctors(searchInput.value);
    });

    // Filter doctors as user types
    searchInput.addEventListener('input', (e) => {
        filterDoctors(e.target.value);
        selectElement.style.display = 'block';
    });

    // Handle doctor selection
    selectElement.addEventListener('change', () => {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        if (selectedOption.value) {
            searchInput.value = selectedOption.textContent;
            selectElement.style.display = 'none';
        }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !selectElement.contains(e.target)) {
            selectElement.style.display = 'none';
        }
    });
}

function filterDoctors(searchTerm) {
    const selectElement = document.getElementById('lichhen-mabacsi');
    if (!selectElement) return;

    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        // Show all doctors if search is empty
        populateDoctorDropdown(allDoctors);
        return;
    }

    // Filter doctors by ID, username, fullname, or combined "ID - Fullname"
    const filtered = allDoctors.filter(doctor => {
        const id = doctor.maNguoiDung.toString();
        const username = (doctor.tenDangNhap || '').toLowerCase();
        const fullname = (doctor.hoTen || '').toLowerCase();
        const combined = `${id} - ${fullname}`;

        return id.includes(term) ||
            username.includes(term) ||
            fullname.includes(term) ||
            combined.includes(term);
    });

    populateDoctorDropdown(filtered);
}

// Medical Record patient search functionality
function initializeMedicalRecordPatientSearch() {
    const searchInput = document.getElementById('hosobenhan-mabenhnhan-search');
    const selectElement = document.getElementById('hosobenhan-mabenhnhan');

    if (!searchInput || !selectElement) return;

    // Populate with existing patients
    populateMedicalRecordPatientDropdown(allPatients);

    // Show dropdown when search input is focused
    searchInput.addEventListener('focus', () => {
        selectElement.style.display = 'block';
        filterMedicalRecordPatients(searchInput.value);
    });

    // Filter patients as user types
    searchInput.addEventListener('input', (e) => {
        filterMedicalRecordPatients(e.target.value);
        selectElement.style.display = 'block';
    });

    // Handle patient selection
    selectElement.addEventListener('change', () => {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        if (selectedOption.value) {
            searchInput.value = selectedOption.textContent;
            selectElement.style.display = 'none';
        }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !selectElement.contains(e.target)) {
            selectElement.style.display = 'none';
        }
    });
}

function populateMedicalRecordPatientDropdown(patients) {
    const selectElement = document.getElementById('hosobenhan-mabenhnhan');
    if (!selectElement) return;

    selectElement.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.maNguoiDung;
        option.textContent = `${patient.maNguoiDung} - ${patient.hoTen}`;
        selectElement.appendChild(option);
    });
}

function filterMedicalRecordPatients(searchTerm) {
    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        populateMedicalRecordPatientDropdown(allPatients);
        return;
    }

    const filtered = allPatients.filter(patient => {
        const id = patient.maNguoiDung.toString();
        const username = (patient.tenDangNhap || '').toLowerCase();
        const fullname = (patient.hoTen || '').toLowerCase();
        const combined = `${id} - ${fullname}`;

        return id.includes(term) || username.includes(term) || fullname.includes(term) || combined.includes(term);
    });

    populateMedicalRecordPatientDropdown(filtered);
}

// Medical Record doctor search functionality
function initializeMedicalRecordDoctorSearch() {
    const searchInput = document.getElementById('hosobenhan-mabacsi-search');
    const selectElement = document.getElementById('hosobenhan-mabacsi');

    if (!searchInput || !selectElement) return;

    // Populate with existing doctors
    populateMedicalRecordDoctorDropdown(allDoctors);

    // Show dropdown when search input is focused
    searchInput.addEventListener('focus', () => {
        selectElement.style.display = 'block';
        filterMedicalRecordDoctors(searchInput.value);
    });

    // Filter doctors as user types
    searchInput.addEventListener('input', (e) => {
        filterMedicalRecordDoctors(e.target.value);
        selectElement.style.display = 'block';
    });

    // Handle doctor selection
    selectElement.addEventListener('change', () => {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        if (selectedOption.value) {
            searchInput.value = selectedOption.textContent;
            selectElement.style.display = 'none';
        }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !selectElement.contains(e.target)) {
            selectElement.style.display = 'none';
        }
    });
}

function populateMedicalRecordDoctorDropdown(doctors) {
    const selectElement = document.getElementById('hosobenhan-mabacsi');
    if (!selectElement) return;

    selectElement.innerHTML = '<option value="">Select Doctor</option>';

    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.maNguoiDung;
        option.textContent = `${doctor.maNguoiDung} - ${doctor.hoTen}`;
        selectElement.appendChild(option);
    });
}

function filterMedicalRecordDoctors(searchTerm) {
    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        populateMedicalRecordDoctorDropdown(allDoctors);
        return;
    }

    const filtered = allDoctors.filter(doctor => {
        const id = doctor.maNguoiDung.toString();
        const username = (doctor.tenDangNhap || '').toLowerCase();
        const fullname = (doctor.hoTen || '').toLowerCase();
        const combined = `${id} - ${fullname}`;

        return id.includes(term) || username.includes(term) || fullname.includes(term) || combined.includes(term);
    });

    populateMedicalRecordDoctorDropdown(filtered);
}

// Medicine dropdown functionality
let allMedicines = [];

async function loadMedicines() {
    try {
        const response = await fetch(`${API_BASE}/thuoc`);
        const medicines = await response.json();

        allMedicines = medicines;

        populateMedicineDropdown(allMedicines);
    } catch (error) {
        console.error('Error loading medicines:', error);
    }
}

function populateMedicineDropdown(medicines) {
    const selectElement = document.getElementById('chitiethoadon-mathuoc');
    if (!selectElement) return;

    // Clear existing options except the first one
    selectElement.innerHTML = '<option value="">Select Medicine</option>';

    medicines.forEach(medicine => {
        const option = document.createElement('option');
        option.value = medicine.maThuoc;
        // Format: "ID - Name - Quantity"
        const quantity = medicine.soLuongKho !== undefined ? medicine.soLuongKho : 0;
        option.textContent = `${medicine.maThuoc} - ${medicine.tenThuoc} (${medicine.donViTinh}) - SL: ${quantity}`;
        option.dataset.name = medicine.tenThuoc || '';
        option.dataset.quantity = quantity;
        option.dataset.price = medicine.giaHienTai || 0;
        option.dataset.stock = quantity;
        selectElement.appendChild(option);
    });
}

function initializeMedicineSearch() {
    const searchInput = document.getElementById('chitiethoadon-mathuoc-search');
    const selectElement = document.getElementById('chitiethoadon-mathuoc');

    if (!searchInput || !selectElement) return;

    // Show dropdown when search input is focused
    searchInput.addEventListener('focus', () => {
        selectElement.style.display = 'block';
        // If value appears to be a selected item (contains " - "), show all options
        if (searchInput.value.includes(' - ')) {
            populateMedicineDropdown(allMedicines);
        } else {
            filterMedicines(searchInput.value);
        }
    });

    // Filter medicines as user types
    searchInput.addEventListener('input', (e) => {
        filterMedicines(e.target.value);
        selectElement.style.display = 'block';
    });

    // Handle medicine selection
    selectElement.addEventListener('change', () => {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        if (selectedOption.value) {
            searchInput.value = selectedOption.textContent;
            selectElement.style.display = 'none';

            // Set max quantity and store price
            const stock = parseInt(selectedOption.dataset.stock) || 0;
            const price = parseFloat(selectedOption.dataset.price) || 0;

            const quantityInput = document.getElementById('chitiethoadon-soluong');
            const unitPriceInput = document.getElementById('chitiethoadon-giaban');
            const totalPriceInput = document.getElementById('chitiethoadon-thanhtien');

            if (quantityInput) {
                quantityInput.max = stock;
                quantityInput.dataset.unitPrice = price;
                quantityInput.placeholder = `Quantity (Max: ${stock})`;
                quantityInput.value = ''; // Reset quantity
            }

            // Set Unit Price
            if (unitPriceInput) {
                unitPriceInput.value = price;
            }

            // Clear Total Price input
            if (totalPriceInput) {
                totalPriceInput.value = '';
            }
        }
    });

    // Calculate price on quantity change
    const quantityInput = document.getElementById('chitiethoadon-soluong');
    if (quantityInput) {
        quantityInput.addEventListener('input', function () {
            const max = parseInt(this.max) || 0;
            let val = parseInt(this.value) || 0;
            const unitPrice = parseFloat(this.dataset.unitPrice) || 0;

            // Validate Max Quantity
            if (max > 0 && val > max) {
                alert(`Max quantity allowed is ${max}`);
                this.value = max;
                val = max;
            }

            // Calculate Total Price
            const totalPriceInput = document.getElementById('chitiethoadon-thanhtien');
            if (totalPriceInput) {
                if (val > 0) {
                    totalPriceInput.value = val * unitPrice;
                } else {
                    totalPriceInput.value = 0;
                }
            }
        });
    }

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !selectElement.contains(e.target)) {
            selectElement.style.display = 'none';
        }
    });
}

function filterMedicines(searchTerm) {
    const selectElement = document.getElementById('chitiethoadon-mathuoc');
    if (!selectElement) return;

    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        // Show all medicines if search is empty
        populateMedicineDropdown(allMedicines);
        return;
    }

    // Filter medicines by ID or name
    const filtered = allMedicines.filter(medicine => {
        const id = medicine.maThuoc.toString();
        const name = (medicine.tenThuoc || '').toLowerCase();

        return id.includes(term) || name.includes(term);
    });

    populateMedicineDropdown(filtered);
}

// Logout Function
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}
