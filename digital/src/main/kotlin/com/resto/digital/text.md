# Architecture Backend — Application Restaurant Scan & Commande

## 1. Core Domain (Domaine Métier Principal)

| Entité / Module | DTOs | Mappers | Repository (Méthodes clés) | Service | Controller |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Restaurant** | `RestaurantRequest`<br>`RestaurantResponse` | `toRestaurantResponse`<br>`toMyResaurantResponse` | Standard (CRUD) | `create`<br>`listRestaurant` | `create`<br>`listRestaurant` |
| **Category** | `CategoryRequest`<br>`CategoryResponse` | `toCategoryResponse` | `findByRestaurantIdAndArchivedFalseOrderByDisplayOrderAsc` | `create`<br>`getByRestaurantId`<br>`getOwnedCategory`<br>`update` *(private)*<br>`archive` | `create`<br>`getByRestaurantId`<br>`update`<br>`archive` |
| **Dish** *(Plats)* | `DishRequest`<br>`DishResponse` | `toDishResponse` | `findByCategoryIdAndArchivedFalseOrderByDisplayOrderAsc`<br>`findByCategoryRestaurantIdAndAvailableTrueAndArchivedFalseOrderByDisplayOrderAsc`<br>`existsByCategoryIdAndArchivedFalse` | `create`<br>`getByCategory`<br>`update`<br>`setAvailable`<br>`archive`<br>`getVerifiedCategory`<br>`getOwnedDish`<br>`applyRequestToDish` | `create`<br>`getByCategory`<br>`update`<br>`setAvailable`<br>`archive` |
| **RestaurantTable** | `TableRequest`<br>`TableResponse` | `toTableResponse` | `findByRestaurantIdOrderByNumberAsc`<br>`findByQrTokenAndActiveTrue` | `create`<br>`listByRestaurant`<br>`findByQrTokenAndActiveTrue`<br>`getOwnedTable`<br>`setActive`<br>`regenerateQr`<br>`delete` | `create`<br>`listByRestaurant` |
| **Order** *(Commandes)* | `OrderRequest`<br>`OrderLineRequest`<br>`OrderResponse`<br>`OrderLineResponse`<br>`UpdateOrderStatusRequest`<br>`OrderEvent`<br>`TrackingLine`<br>`TrackingResponse` | `toOrderResponse` | `findActive`<br>`existsByTableId` | `create`<br>`listActive`<br>`updateOrderStatus`<br>`markAsPaid`<br>`tracking` | `create`<br>`listActive`<br>`updateStatus`<br>`updatePaid`<br>`tracking` |
| **OrderLine** | Géré avec Order | `toOrderLineResponse` | Inclus dans OrderRepository | Inclus dans OrderService | Inclus dans OrderController |
| **ServiceCall** *(Appels Serveur)* | `ServiceCallRequest`<br>`ServiceCallResponse`<br>`ServiceCallEvent` | `toServiceCallResponse` | `findByRestaurantIdAndResolvedFalseOrderByCreatedAtAsc`<br>`findByTableIdAndTypeAndResolvedFalse` | `create`<br>`listPending`<br>`resolve` | `create`<br>`listPending`<br>`resolve` |

---

## 2. Authentification, Administration & Services

| Module / Fonction | DTOs | Mappers | Repository (Méthodes clés) | Service | Controller |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AppUser** | `LoginRequest`<br>`LoginResponse`<br>`RegisterRequest`<br>`RegisterResponse` | — | `findByEmail`<br>`findByRestaurantIdOrderByCreatedAtAsc` | `login`<br>`register` | `login`<br>`register` |
| **Staff** | `CreateStaffRequest`<br>`StaffResponse` | `toStaffResponse` | `findByEmail`<br>`findByRestaurantIdOrderByCreatedAtAsc` | `create`<br>`list`<br>`setActive` | `create`<br>`list`<br>`setActive` |
| **Menu** *(Consultation)* | — | `toMenuDish`<br>`toMenuCategory` | — | `getMenu` | `getMenu` |
| **Profile / Me** | — | — | — | `meService`<br>`RestaurantProfileService` (`get`, `find`, `update`) | `meController` |
| **Subscription** | — | — | `findByRestaurantId`<br>`existsByPaymentReference` | `status`<br>`activate`<br>`plans` | `BillingController` (`plans`, `mySubscription`) |
| **Referral** *(Parrainage)* | *(Reporté V1)* | *(Reporté V1)* | *(Reporté V1)* | *(Reporté V1)* | *(Reporté V1)* |

---

## 3. Composants Transversaux (Cross-Cutting Concerns)

### 🏷️ Énumérations (Enums)

| Fichier Source | Enum Class | Usage / Description |
| :--- | :--- | :--- |
| `billing.kt` | `AccessState` | État d'accès et de facturation |
| `enum.kt` | `TableStatus` | Statuts des tables (Libre, Occupée, etc.) |
| `enum.kt` | `OrderType` | Types de commande (Sur place, À emporter) |
| `enum.kt` | `OrderStatus` | Statuts des commandes (Pending, Cooking, Served, Paid, Cancelled) |
| `enum.kt` | `ServiceCallType` | Types d'appels serveur (Appel serveur, Demande d'addition, Problème) |
| `enum.kt` | `SubscriptionStatus` | Statuts des abonnements (Active, Expired, Pending) |
| `enum.kt` | `ReferralStatus` | Statuts du programme de parrainage |
| `user.kt` | `Role` | Rôles système (`SUPER_ADMIN`, `OWNER`, `STAFF`, `CUSTOMER`) |

### 🔒 Sécurité & Authentification

| Composant | Type / Rôle | Description |
| :--- | :--- | :--- |
| `@AuthUser`, `@CurrentUser` | Annotations / Context | Injections contextuelles de l'utilisateur connecté |
| `JwtService` | Security Service | Génération, décodage et validation des tokens JWT |
| `SecurityConfig` | Spring Security Config | Définition des filtres HTTP, règles d'accès et endpoints publics/privés |
| `SubscriptionFilter` | HTTP Filter | Vérification du statut d'abonnement du restaurant sur les endpoints protégés |
| `StompAuthInterceptor` | WebSocket Interceptor | Interception et validation des tokens JWT lors des connexions STOMP/WebSocket |
| `doFilterInternal` | Filter Method | Exécution du filtre principal d'authentification sur les requêtes entrantes |

### ⚠️ Exceptions & Configurations

| Composant | Catégorie | Description |
| :--- | :--- | :--- |
| `GlobalExceptionHandler` | Controller Advice | Centralisation des réponses d'erreurs pour l'API REST |
| `ConflictException` | Custom Exception | Exception levée lors d'un conflit de ressources (409) |
| `InvalidCredentialsException` | Custom Exception | Exception levée lors d'une erreur d'authentification (401) |
| `RestaurantUnavailableException` | Custom Exception | Exception levée si le restaurant est inactif ou désactivé |
| `CorsConfig` / `openApi` | Configuration Web | Support CORS multi-origines et documentation Swagger / OpenAPI |
| `OrderEventListener` / `ServiceCallEventListener` | Event Listeners | Traitement asynchrone des événements (ex: notifications push, WebSockets) |
| `PasswordConfig` / `PlanInitializer` | Initializer & Bean | Configuration BCrypt / PasswordEncoder et création initiale des offres d'abonnement |
| `SuperAdminInitializer` / `WebSocketConfig` | Initializer & Config | Bootstrapping du compte SuperAdmin et configuration des endpoints STOMP WebSocket |