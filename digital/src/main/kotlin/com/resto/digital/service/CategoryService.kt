package com.resto.digital.service

import com.resto.digital.dto.CategoryRequest
import com.resto.digital.dto.CategoryResponse
import com.resto.digital.entity.Category
import com.resto.digital.exception.ConflictException
import com.resto.digital.mapper.toCategoryResponse
import com.resto.digital.repository.CategoryRepository
import com.resto.digital.repository.DishRepository
import com.resto.digital.repository.RestaurantRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class CategoryService (
    private val categoryRepository: CategoryRepository,
    private val restaurantRepository: RestaurantRepository,
    val dishRepository: DishRepository
) {
    fun create (request: CategoryRequest, restaurantId: UUID) : CategoryResponse {
        val restaurant = restaurantRepository.findById(restaurantId).orElseThrow{ NoSuchElementException("Restaurant introuvable avec l'ID : $restaurantId") }
        val category = Category().apply { 
            name = request.name
            description = request.description
            displayOrder = request.displayOrder
            this.restaurant = restaurant
        }
        val saved = categoryRepository.save(category)
        return saved.toCategoryResponse()
    }

    @Transactional(readOnly = true)
    fun getByRestaurantId(restaurantId: UUID) : List<CategoryResponse> {
        return categoryRepository.findByRestaurantIdAndArchivedFalseOrderByDisplayOrderAsc(restaurantId).map { it.toCategoryResponse() }
    }

    private fun getOwnedCategory(id: UUID, restaurantId: UUID): Category {
        val category = categoryRepository.findById(id)
            .orElseThrow { NoSuchElementException("Catégorie introuvable") }
        if (category.restaurant.id != restaurantId || category.archived) {
            throw NoSuchElementException("Catégorie introuvable")
        }
        return category
    }

    @Transactional
    fun update(id: UUID, request: CategoryRequest, restaurantId: UUID): CategoryResponse {
        val category = getOwnedCategory(id, restaurantId)
        category.apply {
            name = request.name
            description = request.description
            displayOrder = request.displayOrder
        }
        return categoryRepository.save(category).toCategoryResponse()
    }

    @Transactional
    fun archive(id: UUID, restaurantId: UUID) {
        val category = getOwnedCategory(id, restaurantId)
        if (dishRepository.existsByCategoryIdAndArchivedFalse(category.id!!)) {
            throw ConflictException("Retirez ou déplacez d'abord ses plats.")
        }
        category.archived = true
        categoryRepository.save(category)
    }

}

