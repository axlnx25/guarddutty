package com.douane.guarddutty.students.mapper;

import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.dto.StudentDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface StudentMapper {

    @Mapping(target = "matricule",     source = "user.matricule")
    @Mapping(target = "promotionId",   source = "promotion.id")
    @Mapping(target = "promotionCode", source = "promotion.code")
    @Mapping(target = "groupId",       ignore = true)   // rempli par le service
    @Mapping(target = "groupName",     ignore = true)   // rempli par le service
    StudentDto toDto(Student student);
}
