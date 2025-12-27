package com.example.demo.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TrangThaiLichHen {
    CHO_KHAM("Chờ khám"),
    DA_KHAM("Đã khám"),
    HUY("Hủy");

    private final String displayName;

    TrangThaiLichHen(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    @JsonCreator
    public static TrangThaiLichHen fromDisplayName(String displayName) {
        for (TrangThaiLichHen status : TrangThaiLichHen.values()) {
            if (status.displayName.equals(displayName)) {
                return status;
            }
        }
        return CHO_KHAM; // Default
    }
}

