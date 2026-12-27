package com.resto.digital.controller

import com.resto.digital.dto.MenuResponse
import com.resto.digital.service.MenuService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping("/api/restaurants")
class MenuController (
    private val menuService: MenuService
){
    @GetMapping("/{restaurantId}/menu")
    fun getMenu(@PathVariable restaurantId: UUID): MenuResponse {
        return menuService.getMenu(restaurantId)
    }
}