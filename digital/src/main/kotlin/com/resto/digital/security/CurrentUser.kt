package com.resto.digital.security

import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Component
import java.util.UUID
import org.springframework.security.access.AccessDeniedException

@Component
class CurrentUser {
    fun get(): AuthUser =
        SecurityContextHolder.getContext().authentication?.principal as? AuthUser
            ?: throw AccessDeniedException("Authentification requise")

    fun restaurantId(): UUID =
        get().restaurantId ?: throw AccessDeniedException("Aucun restaurant associé à ce compte")
}