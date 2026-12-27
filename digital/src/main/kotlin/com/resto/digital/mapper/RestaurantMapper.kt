package com.resto.digital.mapper

import com.resto.digital.dto.MyRestaurantResponse
import com.resto.digital.entity.Restaurant

fun Restaurant.toMyResaurantResponse() = MyRestaurantResponse(
    id = this.id!!,
    name = this.name,
    phone = this.phone,
    city = this.city,
    address = this.address,
    district = this.district,
    description = this.description,
    logo = this.logo,
    coverImage = this.coverImage,
)