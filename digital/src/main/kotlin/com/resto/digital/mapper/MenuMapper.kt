package com.resto.digital.mapper

import com.resto.digital.dto.MenuCategory
import com.resto.digital.dto.MenuDishes
import com.resto.digital.entity.Category
import com.resto.digital.entity.Dish

fun Dish.toMenuDish() = MenuDishes(
    id = this.id!!,
    name = this.name,
    description = this.description,
    price = this.price,
    imageUrl = this.imageUrl,
)

fun Category.toMenuCategory(dishes: List<MenuDishes>) = MenuCategory(
    id = this.id!!,
    name = this.name,
    description = this.description,
    dish = dishes
)
