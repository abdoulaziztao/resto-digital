package com.resto.digital.repository

import com.resto.digital.entity.OrderCounter
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.time.LocalDate
import java.util.UUID

interface OrderCounterRepository : JpaRepository<OrderCounter, UUID> {
    @Query(
        nativeQuery = true,
        value = """
            insert into order_counter (id, restaurant_id, order_date, last_number)
            values (gen_random_uuid(), :rid, :day, 1)
            on conflict (restaurant_id, order_date)
            do update set last_number = order_counter.last_number + 1
            returning last_number
        """
    )
    fun next(@Param("rid") rid: UUID, @Param("day") day: LocalDate): Int
}