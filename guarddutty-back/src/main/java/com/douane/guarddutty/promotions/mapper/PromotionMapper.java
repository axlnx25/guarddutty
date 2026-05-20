package com.douane.guarddutty.promotions.mapper;

import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.dto.PromotionDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PromotionMapper {

    @Mapping(target = "isActive",     source = "active")
    @Mapping(target = "studentCount", ignore = true)
    @Mapping(target = "groupCount",   ignore = true)
    @Mapping(target = "hasConfig",    ignore = true)
    PromotionDto toDto(Promotion p);
}
