package com.resto.digital.storage

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.nio.file.Files
import java.nio.file.Path
import java.util.*

interface ImageStorage {
    fun save(restaurantId: UUID, bytes: ByteArray, extension: String): String   // renvoie l'URL publique
}

@Component
class LocalImageStorage(
    @Value($$"${app.storage.dir:./uploads}") dir: String,
    @Value($$"${app.public-base-url:http://localhost:8080}") private val baseUrl: String,
) : ImageStorage {

    private val root: Path = Path.of(dir).toAbsolutePath().normalize()

    override fun save(restaurantId: UUID, bytes: ByteArray, extension: String): String {
        val folder = root.resolve(restaurantId.toString())
        Files.createDirectories(folder)
        val name = "${UUID.randomUUID()}.$extension"
        Files.write(folder.resolve(name), bytes)
        return "${baseUrl.trimEnd('/')}/uploads/$restaurantId/$name"
    }
}