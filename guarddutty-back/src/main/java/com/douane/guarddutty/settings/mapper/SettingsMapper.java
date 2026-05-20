package com.douane.guarddutty.settings.mapper;

import com.douane.guarddutty.settings.domain.SystemSettings;
import com.douane.guarddutty.settings.dto.SettingsDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface SettingsMapper {

    @Mapping(target = "promotionId", source = "promotion.id")
    @Mapping(target = "startHour",   expression = "java(s.getStartHour().toString())")
    @Mapping(target = "endHour",     expression = "java(s.getEndHour().toString())")
    SettingsDto toDto(SystemSettings s);
}
