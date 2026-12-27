package com.resto.digital.repository

import com.resto.digital.entity.ServiceCall
import com.resto.digital.enums.ServiceCallType
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.UUID

@Repository
interface ServiceCallRepository : JpaRepository<ServiceCall, UUID> {
    fun findByRestaurantIdAndResolvedFalseOrderByCreatedAtAsc(restaurantId: UUID): List<ServiceCall>
    fun findByTableIdAndTypeAndResolvedFalse(tableId: UUID, type: ServiceCallType): ServiceCall?
}