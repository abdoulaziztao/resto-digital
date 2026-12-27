package com.resto.digital.service

import com.resto.digital.dto.ImageResponse
import com.resto.digital.storage.ImageStorage
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import java.awt.RenderingHints
import java.awt.image.BufferedImage
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.util.*
import javax.imageio.ImageIO
import kotlin.math.max
import kotlin.math.roundToInt


@Service
class ImageService(private val storage: ImageStorage) {

    private enum class Format(val extension: String) { JPEG("jpg"), PNG("png") }

    fun store(restaurantId: UUID, file: MultipartFile): ImageResponse {
        require(!file.isEmpty) { "Fichier vide" }
        val bytes = file.bytes
        val format = detectFormat(bytes)
            ?: throw IllegalArgumentException("Format non accepté : JPEG ou PNG seulement")

        val image = try { readSafely(bytes) } catch (e: IOException) {
            throw IllegalArgumentException("Image illisible")
        }
        val output = ByteArrayOutputStream()
        check(ImageIO.write(resize(image), format.extension, output)) { "Impossible de traiter cette image" }

        return ImageResponse(storage.save(restaurantId, output.toByteArray(), format.extension))
    }

    // On lit les premiers octets du fichier : le nom et le Content-Type envoyés par le client sont ignorés.
    private fun detectFormat(b: ByteArray): Format? = when {
        b.size > 8 && b[0] == 0xFF.toByte() && b[1] == 0xD8.toByte() && b[2] == 0xFF.toByte() -> Format.JPEG
        b.size > 8 && b[0] == 0x89.toByte() && b[1] == 'P'.code.toByte() &&
                b[2] == 'N'.code.toByte() && b[3] == 'G'.code.toByte() -> Format.PNG
        else -> null
    }

    // Les dimensions sont vérifiées AVANT de décoder l'image entière (protège contre les images piégées).
    private fun readSafely(bytes: ByteArray): BufferedImage {
        ImageIO.createImageInputStream(ByteArrayInputStream(bytes)).use { stream ->
            val readers = ImageIO.getImageReaders(stream)
            require(readers.hasNext()) { "Image illisible" }
            val reader = readers.next()
            try {
                reader.setInput(stream)
                val pixels = reader.getWidth(0).toLong() * reader.getHeight(0)
                require(pixels <= MAX_PIXELS) { "Image trop grande (dimensions)" }
                return reader.read(0)
            } finally {
                reader.dispose()
            }
        }
    }

    private fun resize(src: BufferedImage): BufferedImage {
        val longest = max(src.width, src.height)
        if (longest <= MAX_SIDE) return src
        val scale = MAX_SIDE.toDouble() / longest
        val w = (src.width * scale).roundToInt().coerceAtLeast(1)
        val h = (src.height * scale).roundToInt().coerceAtLeast(1)
        val type = if (src.colorModel.hasAlpha()) BufferedImage.TYPE_INT_ARGB else BufferedImage.TYPE_INT_RGB
        val out = BufferedImage(w, h, type)
        val g = out.createGraphics()
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR)
        g.drawImage(src, 0, 0, w, h, null)
        g.dispose()
        return out
    }

    private companion object {
        const val MAX_SIDE = 1280
        const val MAX_PIXELS = 25_000_000L
    }
}