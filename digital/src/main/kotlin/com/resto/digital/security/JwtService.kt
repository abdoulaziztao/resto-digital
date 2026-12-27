package com.resto.digital.security

import com.resto.digital.entity.AppUser
import com.resto.digital.enums.Role
import io.jsonwebtoken.JwtException
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.time.Instant
import java.util.*
import javax.crypto.SecretKey

@Service
class JwtService(
    @Value($$"${app.jwt.secret}") secret: String,
    @Value($$"${app.jwt.expiration-minutes:720}") private val expirationMinutes: Long,
    @Value($$"${app.demo.enabled:false}") private val demoEnabled: Boolean,
    @Value($$"${app.demo-seed.email:}") private val demoEmail: String,
) {
    private val key: SecretKey = Keys.hmacShaKeyFor(secret.toByteArray(Charsets.UTF_8))

    fun generate(user: AppUser): String {
        val now = Instant.now()
        val minutes = when {
            user.role == Role.SUPER_ADMIN -> 60L
            demoEnabled && demoEmail.isNotBlank() &&
                    user.email.equals(demoEmail.trim(), ignoreCase = true) -> 7L * 24 * 60
            else -> expirationMinutes
        }

        return Jwts.builder()
            .subject(user.id.toString())
            .claim("role", user.role.name)
            .claim("restaurantId", user.restaurant?.id?.toString())
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusSeconds(minutes * 60)))
            .signWith(key)
            .compact()

    }



    fun parse(token: String): AuthUser? = try {
        val claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).payload
        AuthUser(
            id = UUID.fromString(claims.subject),
            role = Role.valueOf(claims.get("role", String::class.java)),
            restaurantId = claims.get("restaurantId", String::class.java)?.let { UUID.fromString(it) },
            issuedAt = claims.issuedAt.toInstant(),
            expiresAt = claims.expiration.toInstant()
        )
    } catch (e: JwtException) {
        null
    } catch (e: IllegalArgumentException) {
        null
    }

}