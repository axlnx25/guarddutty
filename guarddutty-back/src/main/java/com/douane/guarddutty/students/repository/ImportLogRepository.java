package com.douane.guarddutty.students.repository;

import com.douane.guarddutty.students.domain.ImportLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ImportLogRepository extends JpaRepository<ImportLog, UUID> {
}
