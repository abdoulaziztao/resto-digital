package com.resto.digital.service

import com.resto.digital.dto.MyRestaurantResponse
import com.resto.digital.dto.UpdateRestaurantRequest
import com.resto.digital.mapper.toMyResaurantResponse
import com.resto.digital.repository.RestaurantRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class RestaurantProfileService (
    private val restaurantRepository: RestaurantRepository
) {
    @Transactional(readOnly = true)
    fun get(restaurantId: UUID) = find(restaurantId).toMyResaurantResponse()

    @Transactional
    fun update(restaurantId: UUID, request: UpdateRestaurantRequest): MyRestaurantResponse {
        val restaurant = find(restaurantId).apply {
            name = request.name.trim()
            phone = request.phone
            city = request.city
            address = request.address
            district = request.district
            description = request.description
            logo = request.logo
            coverImage = request.coverImage
        }
        return restaurantRepository.save(restaurant).toMyResaurantResponse()
    }

    private fun find(id: UUID) = restaurantRepository.findById(id)
        .orElseThrow { NoSuchElementException("Restaurant introuvable") }
}