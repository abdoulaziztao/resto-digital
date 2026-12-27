package com.resto.digital.repository

import com.resto.digital.entity.Category
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface CategoryRepository : JpaRepository<Category, UUID>{
    fun findByRestaurantIdAndArchivedFalseOrderByDisplayOrderAsc(restaurantId: UUID): List<Category>
}