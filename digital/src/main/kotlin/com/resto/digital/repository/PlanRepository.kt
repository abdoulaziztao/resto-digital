package com.resto.digital.repository

import com.resto.digital.entity.Plan
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface PlanRepository : JpaRepository<Plan, UUID> {
    fun findByCodeAndActiveTrue(code: String): Plan?
    fun findByActiveTrueOrderByDurationMonthsAsc(): List<Plan>
}