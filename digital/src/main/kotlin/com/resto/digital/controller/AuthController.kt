package com.resto.digital.controller

import com.resto.digital.dto.*
import com.resto.digital.security.RateLimitService
import com.resto.digital.service.AccountService
import com.resto.digital.service.AuthService
import com.resto.digital.service.RegistrationService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val registrationService: RegistrationService,
    private val rateLimit: RateLimitService,
    private val accountService: AccountService,
    private val authService: AuthService
) {
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    fun register(@Valid @RequestBody body: RegisterRequest, request: HttpServletRequest): RegisterResponse {
        rateLimit.check("register", request.remoteAddr, 10, 3600)
        return registrationService.register(body)
    }

    @PostMapping("/login")
    fun login (@Valid @RequestBody body: LoginRequest, request: HttpServletRequest): LoginResponse {
        rateLimit.check("login", request.remoteAddr, 10, 3600)
        return authService.login(body, request.remoteAddr)
    }

    @PostMapping("/verify-email") @ResponseStatus(HttpStatus.NO_CONTENT)
    fun verifyEmail(@Valid @RequestBody b: VerifyEmailRequest) = accountService.verifyEmail(b.token)

    @PostMapping("/resend-verification") @ResponseStatus(HttpStatus.NO_CONTENT)
    fun resend(@Valid @RequestBody b: EmailRequest, request: HttpServletRequest) =
        accountService.resendVerification(b.email, request.remoteAddr)

    @PostMapping("/forgot-password") @ResponseStatus(HttpStatus.NO_CONTENT)
    fun forgot(@Valid @RequestBody b: EmailRequest, request: HttpServletRequest) =
        accountService.forgotPassword(b.email, request.remoteAddr)

    @PostMapping("/reset-password") @ResponseStatus(HttpStatus.NO_CONTENT)
    fun reset(@Valid @RequestBody b: ResetPasswordRequest) =
        accountService.resetPassword(b.token, b.newPassword)
}