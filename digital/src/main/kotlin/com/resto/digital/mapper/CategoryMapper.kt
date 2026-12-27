package com.resto.digital.mapper

import com.resto.digital.dto.CategoryResponse
import com.resto.digital.entity.Category


fun Category.toCategoryResponse() = CategoryResponse(
    id = this.id!!,
    name = this.name,
    description = this.description,
    displayOrder = this.displayOrder,
    restaurantId = this.restaurant.id!!,
)