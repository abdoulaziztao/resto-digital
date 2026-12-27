package com.resto.digital.service

import com.resto.digital.dto.DishRequest
import com.resto.digital.dto.DishResponse
import com.resto.digital.entity.Dish
import com.resto.digital.mapper.toDishResponse
import com.resto.digital.repository.CategoryRepository
import com.resto.digital.repository.DishRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class DishService (
    private val dishRepository: DishRepository,
    private val categoryRepository: CategoryRepository,
){
    fun create(request: DishRequest, restaurantId: UUID): DishResponse {
        val dish = applyRequestToDish(Dish(), request, restaurantId)
        val saved = dishRepository.save(dish)
        return saved.toDishResponse()
    }

    fun getByCategory(categoryId: UUID, restaurantId: UUID): List<DishResponse> {
        val category = getVerifiedCategory(categoryId, restaurantId)
        return dishRepository.findByCategoryIdAndArchivedFalseOrderByDisplayOrderAsc(category.id!!).map { it.toDishResponse() }
    }

    @Transactional
    fun update(id: UUID, request: DishRequest, restaurantId: UUID): DishResponse {
        val dish = getOwnedDish(id, restaurantId)
        applyRequestToDish(dish, request, restaurantId)
        return dishRepository.save(dish).toDishResponse()
    }

    @Transactional
    fun setAvailable(id: UUID, available: Boolean, restaurantId: UUID): DishResponse {
        val dish = getOwnedDish(id, restaurantId)
        dish.available = available
        return dishRepository.save(dish).toDishResponse()
    }

    @Transactional
    fun archive(id: UUID, restaurantId: UUID) {
        val dish = getOwnedDish(id, restaurantId)
        dish.archived = true
        dish.available = false
        dishRepository.save(dish)
    }

    private fun getVerifiedCategory(categoryId: UUID, restaurantId: UUID) =
        categoryRepository.findById(categoryId)
            .orElseThrow { NoSuchElementException("Catégorie introuvable") }
            .also { category ->
                if (category.restaurant.id != restaurantId || category.archived) {
                    throw NoSuchElementException("Catégorie introuvable")
                }
            }

    private fun getOwnedDish(id: UUID, restaurantId: UUID): Dish {
        val dish = dishRepository.findById(id)
            .orElseThrow { NoSuchElementException("Plat introuvable") }
        if (dish.category.restaurant.id != restaurantId || dish.archived) {
            throw NoSuchElementException("Plat introuvable")
        }
        return dish
    }

    private fun applyRequestToDish(dish: Dish, request: DishRequest, restaurantId: UUID): Dish {
        val category = getVerifiedCategory(request.categoryId, restaurantId)
        return dish.apply {
            name = request.name
            description = request.description
            price = request.price
            available = request.available
            imageUrl = request.imageUrl
            displayOrder = request.displayOrder
            stockQty = request.stockQty
            this.category = category
        }
    }
}