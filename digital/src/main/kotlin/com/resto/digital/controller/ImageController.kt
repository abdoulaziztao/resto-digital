package com.resto.digital.controller

import com.resto.digital.dto.ImageResponse
import com.resto.digital.security.CurrentUser
import com.resto.digital.security.RateLimitService
import com.resto.digital.service.ImageService
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
class ImageController(
    private val imageServiced: ImageService,
    private val currentUser: CurrentUser,
    private val rateLimit: RateLimitService,
) {
    @PostMapping("/api/images", consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    @ResponseStatus(HttpStatus.CREATED)
    fun upload(@RequestParam("file") file: MultipartFile): ImageResponse {
        rateLimit.check("upload", currentUser.get().id.toString(), 30, 3600)
        return imageServiced.store(currentUser.restaurantId(), file)
    }
}