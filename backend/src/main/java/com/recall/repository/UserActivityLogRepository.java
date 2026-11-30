package com.recall.repository;

import com.recall.entity.UserActivityLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserActivityLogRepository extends JpaRepository<UserActivityLogEntity, Long> {
    List<UserActivityLogEntity> findTop50ByOrderByCreatedAtDesc();
    List<UserActivityLogEntity> findByUsernameOrderByCreatedAtDesc(String username);
}
