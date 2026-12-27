package com.resto.digital.dto

import java.util.UUID

//a03a6247-3dd9-41d5-8096-8329f007d528  //1374de0c-5c23-4899-ab38-e8e467faf8f2  //http://localhost:8080/api/restaurants/155c1da9-6328-4c72-ae3c-2987fc690230/menu

//{
//    "id": "628e0058-3a32-4e37-b335-65d55fe79906",
//    "number": "1",
//    "qrToken": "300536a3-3290-468e-8ccc-1d9526014ded",
//    "status": "FREE",
//    "restaurantId": "155c1da9-6328-4c72-ae3c-2987fc690230"
//},

data class MenuDishes(
    val id: UUID,
    val name: String,
    val description: String? =null,
    val price: Int,
    val imageUrl: String? =null
)

data class MenuCategory(
    val id: UUID,
    val name: String,
    val description: String? =null,
    val dish: List<MenuDishes>
)

data class MenuResponse(
    val restaurantId: UUID,
    val restaurantName: String,
    val categories: List<MenuCategory>
)