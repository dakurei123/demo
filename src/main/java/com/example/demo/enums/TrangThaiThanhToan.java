package com.example.demo.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TrangThaiThanhToan {
    CHUA_THANH_TOAN("Chưa thanh toán"),
    DA_THANH_TOAN("Đã thanh toán");

    private final String displayName;

    TrangThaiThanhToan(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    @JsonCreator
    public static TrangThaiThanhToan fromDisplayName(String displayName) {
        for (TrangThaiThanhToan status : TrangThaiThanhToan.values()) {
            if (status.displayName.equals(displayName)) {
                return status;
            }
        }
        return CHUA_THANH_TOAN; // Default
    }
}

