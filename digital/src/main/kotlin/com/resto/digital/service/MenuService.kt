package com.resto.digital.service

import com.resto.digital.dto.MenuResponse
import com.resto.digital.mapper.toMenuCategory
import com.resto.digital.mapper.toMenuDish
import com.resto.digital.repository.CategoryRepository
import com.resto.digital.repository.DishRepository
import com.resto.digital.repository.RestaurantRepository
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class MenuService (
    private val restaurantRepository: RestaurantRepository,
    private val categoryRepository: CategoryRepository,
    private val dishRepository: DishRepository
) {
    @Transactional(readOnly = true)
    fun getMenu (restaurantId: UUID): MenuResponse {
        val restaurant = restaurantRepository.findByIdOrNull(restaurantId)?: throw NoSuchElementException("Restaurant introuvable avec l'ID : $restaurantId")
        val categories = categoryRepository.findByRestaurantIdAndArchivedFalseOrderByDisplayOrderAsc(restaurantId)
        val dishes = dishRepository.findByCategoryRestaurantIdAndAvailableTrueAndArchivedFalseOrderByDisplayOrderAsc(restaurantId)

        val dishesByCategory = dishes.groupBy { it.category.id }

        return MenuResponse(
            restaurantId = restaurant.id!!,
            restaurantName = restaurant.name,
            categories = categories.map { category ->
                category.toMenuCategory(
                    (dishesByCategory[category.id] ?: emptyList()).map { it.toMenuDish() }
                )

            }
        )
    }
}