package com.resto.digital.controller

import com.resto.digital.dto.ChangePasswordRequest
import com.resto.digital.dto.UpdateRestaurantRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.AuthService
import com.resto.digital.service.MeService
import com.resto.digital.service.RestaurantProfileService
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController

@RestController
class MeController (
    private val meService: MeService,
    private val profileService: RestaurantProfileService,
    private val authService: AuthService,
    private val currentUser: CurrentUser
) {
    @GetMapping("/api/me")
    fun me() = meService.me(currentUser.get().id)

    @GetMapping("/api/my-restaurant")
    fun myRestaurant() = profileService.get(currentUser.restaurantId())


    @PutMapping("/api/my-restaurant")
    fun update(@Valid @RequestBody request: UpdateRestaurantRequest) =
        profileService.update(currentUser.restaurantId(), request)

    @PutMapping("/api/me/password")
    fun changePassword(@Valid @RequestBody request: ChangePasswordRequest) =
        authService.changePassword(currentUser.get().id, request)
}