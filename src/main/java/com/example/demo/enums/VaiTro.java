package com.example.demo.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum VaiTro {
    QUAN_TRI_VIEN("Quản trị viên"),
    LE_TAN("Lễ tân"),
    BENH_NHAN("Bệnh nhân"),
    BAC_SI("Bác sĩ");

    private final String displayName;

    VaiTro(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    @JsonCreator
    public static VaiTro fromDisplayName(String displayName) {
        for (VaiTro role : VaiTro.values()) {
            if (role.displayName.equals(displayName)) {
                return role;
            }
        }
        return BENH_NHAN; // Default
    }
}

