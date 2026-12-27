package com.resto.digital.config

import com.resto.digital.entity.AppUser
import com.resto.digital.enums.Role
import com.resto.digital.repository.AppUserRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component

@Component
class SuperAdminInitializer(
    private val userRepository: AppUserRepository,
    private val passwordEncoder: PasswordEncoder,
    @Value($$"${app.superadmin.email}") private val superAdminEmail: String,
    @Value($$"${app.superadmin.password}") private val superAdminPassword: String,
    @Value($$"${app.superadmin.accessCodeHash}") private val superAdminAccessCodeHash: String,
) : ApplicationRunner {

    override fun run(args: ApplicationArguments) {
        if (userRepository.findByEmail(superAdminEmail) != null) return

        val admin = AppUser().apply {
            name = "Super Admin"
            email = superAdminEmail
            passwordHash = passwordEncoder.encode(superAdminPassword)!!
            accessCodeHash = passwordEncoder.encode(superAdminAccessCodeHash.trim())!!
            role = Role.SUPER_ADMIN
        }
        userRepository.save(admin)
    }
}