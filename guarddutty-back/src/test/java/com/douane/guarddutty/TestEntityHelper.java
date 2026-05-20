package com.douane.guarddutty;

import com.douane.guarddutty.shared.domain.BaseEntity;

import java.lang.reflect.Field;
import java.util.UUID;

public final class TestEntityHelper {

    private TestEntityHelper() {}

    public static void setId(BaseEntity entity, UUID id) {
        try {
            Field f = BaseEntity.class.getDeclaredField("id");
            f.setAccessible(true);
            f.set(entity, id);
        } catch (ReflectiveOperationException e) {
            throw new RuntimeException(e);
        }
    }
}
