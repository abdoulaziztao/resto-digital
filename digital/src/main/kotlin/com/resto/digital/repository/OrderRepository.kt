package com.resto.digital.repository

import com.resto.digital.entity.Order
import com.resto.digital.enums.OrderStatus
import com.resto.digital.enums.OrderType
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface OrderRepository : JpaRepository<Order, UUID> {
//    fun findByRestaurantIdAndStatusInOrderByCreatedAtAsc(restaurantId: UUID, statuses: List<OrderStatus>): List<Order>

    @Query(
        """
    select o from com.resto.digital.entity.Order o
    where o.restaurant.id = :restaurantId
      and o.status <> com.resto.digital.enums.OrderStatus.CANCELLED
      and not (o.status = com.resto.digital.enums.OrderStatus.SERVED and o.paid = true)
    order by o.createdAt asc
    """
    )
    fun findActive(@Param("restaurantId") restaurantId: UUID): List<Order>

    fun existsByTableId(tableId: UUID): Boolean

    fun countByTableIdAndStatus(tableId: UUID, status: OrderStatus): Long
    fun countByRestaurantIdAndOrderTypeAndStatus(restaurantId: UUID, orderType: OrderType, status: OrderStatus): Long
}