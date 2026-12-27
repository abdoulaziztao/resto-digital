package com.resto.digital.mapper

import com.resto.digital.dto.TableResponse
import com.resto.digital.entity.RestaurantTable

fun RestaurantTable.toTableResponse() = TableResponse(
    id = this.id!!,
    number = this.number,
    qrToken = this.qrToken,
    status = this.status,
    restaurantId = this.restaurant.id!!
)
