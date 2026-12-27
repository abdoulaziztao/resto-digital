package com.resto.digital.repository

import com.resto.digital.entity.AppUser
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.time.Instant
import java.util.*

@Repository
interface AppUserRepository : JpaRepository<AppUser, UUID> {
    fun findByEmail(email: String): AppUser?

    fun findByRestaurantIdOrderByCreatedAtAsc(restaurantId: UUID): List<AppUser>

    @Query("select u.passwordChangedAt from AppUser u where u.id = :id")
    fun passwordChangedAt(@Param("id") id: UUID): Instant?

    @Query("""
    select count(u) > 0 from AppUser u
    where u.id = :id
      and u.active = true
""")
    fun isAllowed(@Param("id") id: UUID): Boolean
}