package com.resto.digital.repository

import com.resto.digital.entity.RestaurantTable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface TableRepository : JpaRepository<RestaurantTable, UUID> {
//    fun findByQrToken(qrCode: String): RestaurantTable?
    fun findByRestaurantIdOrderByNumberAsc(restaurantId: UUID): List<RestaurantTable>

    fun findByQrTokenAndActiveTrue(qrToken: String): RestaurantTable?

}