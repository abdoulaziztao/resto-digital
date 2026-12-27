package com.resto.digital.repository

import com.resto.digital.entity.Dish
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface DishRepository: JpaRepository<Dish, UUID>{

    fun findByCategoryIdAndArchivedFalseOrderByDisplayOrderAsc(categoryId: UUID): List<Dish>

    fun findByCategoryRestaurantIdAndAvailableTrueAndArchivedFalseOrderByDisplayOrderAsc(restaurantId: UUID): List<Dish>

    fun existsByCategoryIdAndArchivedFalse(categoryId: UUID): Boolean

}
