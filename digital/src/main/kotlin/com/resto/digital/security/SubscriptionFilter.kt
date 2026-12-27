package com.resto.digital.security

import com.resto.digital.enums.Role
import com.resto.digital.service.SubscriptionGuard
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

@Component
class SubscriptionFilter(private val guard: SubscriptionGuard) : OncePerRequestFilter() {

    private val allowedPrefixes = listOf("/api/me", "/api/subscription", "/api/plans", "/api/auth/", "/api/platform/")

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        chain: FilterChain,
    ) {
        val user = SecurityContextHolder.getContext().authentication?.principal as? AuthUser
        val restaurantId = user?.restaurantId
        val path = request.requestURI

        if (user != null && restaurantId != null && user.role != Role.SUPER_ADMIN
            && allowedPrefixes.none { path.startsWith(it) } && guard.isBlocked(restaurantId)
        ) {
            response.status = 402
            response.contentType = "application/json;charset=UTF-8"
            response.writer.write("""{"status":402,"message":"Abonnement expiré : renouvelez pour retrouver l'accès"}""")
            return
        }
        chain.doFilter(request, response)
    }
}