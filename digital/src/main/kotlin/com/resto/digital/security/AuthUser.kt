package com.resto.digital.security

import com.resto.digital.enums.Role
import java.time.Instant
import java.util.*

data class AuthUser(
    val id: UUID,
    val role: Role,
    val restaurantId: UUID?,
    val issuedAt: Instant,
    val expiresAt: Instant
)