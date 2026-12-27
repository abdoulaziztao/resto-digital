package com.resto.digital.repository

import com.resto.digital.entity.Restaurant
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface RestaurantRepository: JpaRepository<Restaurant, UUID> {
}