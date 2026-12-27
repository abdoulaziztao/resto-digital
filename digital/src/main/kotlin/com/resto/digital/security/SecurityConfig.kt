package com.resto.digital.security

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpMethod
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.annotation.web.invoke
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.web.AuthenticationEntryPoint
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.access.AccessDeniedHandler
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter

@Configuration
@EnableWebSecurity
class SecurityConfig(
    private val jwtAuthFilter: JwtAuthFilter,
    private val subscriptionFilter: SubscriptionFilter
) {

    private val unauthorized = AuthenticationEntryPoint { _, response, _ ->
        response.status = 401
        response.contentType = "application/json;charset=UTF-8"
        response.writer.write("""{"status":401,"message":"Authentification requise"}""")
    }

    private val forbidden = AccessDeniedHandler { _, response, _ ->
        response.status = 403
        response.contentType = "application/json;charset=UTF-8"
        response.writer.write("""{"status":403,"message":"Accès refusé"}""")
    }

    @Bean
    fun filterChain(http: HttpSecurity): SecurityFilterChain {
        http {
            csrf { disable() }
            cors { }
            sessionManagement { sessionCreationPolicy = SessionCreationPolicy.STATELESS }
            authorizeHttpRequests {
                authorize(HttpMethod.OPTIONS, "/**", permitAll)
                authorize("/api/auth/**", permitAll)
                authorize(HttpMethod.GET, "/api/restaurants/*/menu", permitAll)
                authorize(HttpMethod.GET, "/api/tables/qr/*", permitAll)
                authorize(HttpMethod.POST, "/api/orders", permitAll)
                authorize(HttpMethod.POST, "/api/calls", permitAll)
                authorize("/ws/**", permitAll)                       // fermé à l'étape 6
                authorize("/swagger-ui/**", permitAll)               // développement seulement
                authorize("/swagger-ui.html", permitAll)
                authorize("/v3/api-docs/**", permitAll)
                authorize(HttpMethod.GET, "/api/orders/*/tracking", permitAll)
                authorize("/api/orders/**", hasAnyRole("ADMIN", "STAFF"))
                authorize("/api/calls/**", hasAnyRole("ADMIN", "STAFF"))
                authorize("/api/categories/**", hasRole("ADMIN"))
                authorize("/api/dishes/**", hasRole("ADMIN"))
                authorize("/api/tables/**", hasRole("ADMIN"))
                authorize("/api/restaurants/**", hasRole("SUPER_ADMIN"))
                authorize("/api/staff/**", hasRole("ADMIN"))
                authorize(HttpMethod.GET, "/api/plans", permitAll)
                authorize("/api/subscription", hasAnyRole("ADMIN", "STAFF"))
                authorize(HttpMethod.PATCH, "/api/dishes/*/available", hasAnyRole("ADMIN", "STAFF"))
                authorize("/api/dishes/**", hasRole("ADMIN"))
                authorize("/api/me", authenticated)
                authorize(HttpMethod.GET, "/api/my-restaurant", hasAnyRole("ADMIN", "STAFF"))
                authorize("/api/my-restaurant", hasRole("ADMIN"))
                authorize("/api/me/**", authenticated)
                authorize(HttpMethod.GET, "/uploads/**", permitAll)
                authorize("/api/images", hasRole("ADMIN"))
                authorize(HttpMethod.POST, "/api/platform/auth/login", permitAll)
                authorize("/api/platform/**", hasRole("SUPER_ADMIN"))
                authorize(anyRequest, denyAll)
            }
            exceptionHandling {
                authenticationEntryPoint = unauthorized
                accessDeniedHandler = forbidden
            }
            addFilterBefore<UsernamePasswordAuthenticationFilter>(jwtAuthFilter)
            addFilterAfter<JwtAuthFilter>(subscriptionFilter)
        }
        return http.build()
    }
}