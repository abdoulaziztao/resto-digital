package com.resto.digital.controller


import com.resto.digital.dto.PlatformLoginRequest
import com.resto.digital.dto.PlatformLoginResponse
import com.resto.digital.service.AuthService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/platform/auth")
class PlatformAuthController(
    private val authService: AuthService,
    ) {

    @PostMapping("/login")
    fun login(@Valid @RequestBody body: PlatformLoginRequest, request: HttpServletRequest): PlatformLoginResponse {
        return authService.platformLogin(body, request.remoteAddr)
    }
}