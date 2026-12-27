package com.resto.digital.exception

import com.resto.digital.dto.ErrorResponse
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.MissingServletRequestParameterException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException
import org.springframework.web.multipart.MaxUploadSizeExceededException
import org.springframework.web.multipart.support.MissingServletRequestPartException

@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(NoSuchElementException::class)
    fun notFound(ex: NoSuchElementException) =
        ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(ErrorResponse(status = 404, message = ex.message ?: "Ressource introuvable"))

    @ExceptionHandler(IllegalArgumentException::class, IllegalStateException::class)
    fun badRequest(ex: RuntimeException) =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = ex.message ?: "Requête invalide"))

    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun unreadableJson(ex: HttpMessageNotReadableException) =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = "Corps de requête invalide (format JSON ou UUID incorrect)"))

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun validation(ex: MethodArgumentNotValidException): ResponseEntity<ErrorResponse> {
        val msg = ex.bindingResult.fieldErrors.firstOrNull()
            ?.let { "${it.field} : ${it.defaultMessage}" } ?: "Champ invalide"
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = msg))
    }

    @ExceptionHandler(Exception::class)
    fun unexpected(ex: Exception) =
        ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorResponse(status = 500, message = "Erreur interne du serveur"))

    @ExceptionHandler(DataIntegrityViolationException::class)
    fun conflict(ex: DataIntegrityViolationException) =
        ResponseEntity.status(HttpStatus.CONFLICT)
            .body(ErrorResponse(status = 409, message = "Cette ressource existe déjà"))

    @ExceptionHandler(ConflictException::class)
    fun duplicate(ex: ConflictException) =
        ResponseEntity.status(HttpStatus.CONFLICT)
            .body(ErrorResponse(status = 409, message = ex.message ?: "Conflit"))

    @ExceptionHandler(InvalidCredentialsException::class)
    fun invalidCredentials(ex: InvalidCredentialsException) =
        ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(ErrorResponse(status = 401, message = "Identifiants invalides"))

    @ExceptionHandler(AccessDeniedException::class)
    fun forbidden(ex: AccessDeniedException) =
        ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(ErrorResponse(status = 403, message = "Accès refusé"))

    @ExceptionHandler(RestaurantUnavailableException::class)
    fun unavailable(ex: RestaurantUnavailableException) =
        ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(ErrorResponse(status = 403, message = ex.message ?: "Indisponible"))

    @ExceptionHandler(MethodArgumentTypeMismatchException::class)
    fun badParam(ex: MethodArgumentTypeMismatchException) =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = "Paramètre invalide : ${ex.name}"))

    @ExceptionHandler(MissingServletRequestParameterException::class)
    fun missingParam(ex: MissingServletRequestParameterException) =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = "Paramètre manquant : ${ex.parameterName}"))

    @ExceptionHandler(TooManyRequestsException::class)
    fun tooMany(ex: TooManyRequestsException) =
        ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
            .header(HttpHeaders.RETRY_AFTER, ex.retryAfterSeconds.toString())

            .body(ErrorResponse(status = 429, message = ex.message ?: "Trop de requêtes"))
    @ExceptionHandler(MaxUploadSizeExceededException::class)
    fun tooLarge(ex: MaxUploadSizeExceededException) =
        ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
            .body(ErrorResponse(status = 413, message = "Image trop lourde : 2 Mo maximum"))

    @ExceptionHandler(MissingServletRequestPartException::class)
    fun missingPart(ex: MissingServletRequestPartException) =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(status = 400, message = "Fichier manquant : le champ « file » est attendu"))

    @ExceptionHandler(EmailNotVerifiedException::class)
    fun emailNotVerified(ex: EmailNotVerifiedException) =
        ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(ErrorResponse(status = 403, message = ex.message!!, code = "EMAIL_NOT_VERIFIED"))
}