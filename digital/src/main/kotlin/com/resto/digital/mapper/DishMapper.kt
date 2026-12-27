package com.resto.digital.mapper

import com.resto.digital.dto.DishResponse
import com.resto.digital.entity.Dish


fun Dish.toDishResponse() = DishResponse(
    id = this.id!!,
    name = this.name,
    description = this.description,
    price = this.price,
    available = this.available,
    displayOrder = this.displayOrder,
    stockQty = this.stockQty,
    imageUrl = this.imageUrl,
    categoryId = this.category.id!!,
)