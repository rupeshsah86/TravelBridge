# TravelBridge – System Architecture

## 1. Introduction

This document describes the proposed system architecture of TravelBridge, a multilingual, offline-first travel companion platform.

It defines the major application components, their responsibilities, communication methods, data storage, security principles, and integration strategies.

**Project:** TravelBridge

**Architecture Style:** Layered Architecture + Modular Monolith

**Status:** Architecture Designed – Implementation Pending

## 2. Architecture Goals

The architecture is designed around the following goals:

- Maintainability through modular components.
- Scalability for future users and destinations.
- Secure authentication and data access.
- Offline-first mobile functionality.
- Reliable data synchronisation.
- Reusable business logic where appropriate.
- Independent development of web, mobile, and backend applications.
- Integration with external services through controlled interfaces.

## 3. High-Level System Architecture

TravelBridge consists of three main application interfaces connected to a central backend.

### Main Components

1. Web Application – React.
2. Mobile Application – React Native and Expo.
3. Admin Application – React.
4. Backend – Java and Spring Boot.
5. Main Database – MySQL.
6. Mobile Local Database – SQLite.
7. External Services – Maps, translation, AI, storage, and notifications.

### Architecture Diagram

```mermaid
flowchart TD
    U[Travellers] --> W[React Web Application]
    U --> M[React Native Mobile Application]
    A[Administrators] --> AD[Admin Application]

    W --> API[REST API - HTTPS]
    M --> API
    AD --> API

    API --> B[Spring Boot Backend]

    B --> AUTH[Authentication Module]
    B --> USER[User Module]
    B --> DEST[Destination Module]
    B --> TRIP[Trip Module]
    B --> EXP[Expense Module]
    B --> TRANS[Translation Module]
    B --> SYNC[Offline Sync Module]
    B --> BIZ[Business Module]

    AUTH --> DB[(MySQL)]
    USER --> DB
    DEST --> DB
    TRIP --> DB
    EXP --> DB
    TRANS --> DB
    SYNC --> DB
    BIZ --> DB

    M --> LOCAL[(SQLite)]
    B --> EXT[External Services]
```

## 4. Frontend Architecture

TravelBridge will have three frontend applications.

### 4.1 Web Application

**Technology:** React, JavaScript, Vite.

Responsibilities:

- User registration and login.
- Personalised dashboard.
- Destination discovery.
- Trip planning.
- Expense management.
- Travel information.
- User profile management.

### 4.2 Mobile Application

**Technology:** React Native and Expo.

Responsibilities:

- Mobile user experience.
- Offline access to downloaded information.
- Local SQLite storage.
- Travel phrasebook.
- Expense recording.
- Saved itineraries.
- Location-related features.
- Synchronisation with the backend.

### 4.3 Admin Application

**Technology:** React.

Responsibilities:

- Destination content management.
- Attraction information management.
- Business verification.
- User management.
- Content moderation.
- Reports and administrative operations.

### 4.4 Shared Code

The applications may share suitable JavaScript utilities, validation logic, API types, and business rules.

Web React components and React Native components will remain platform-specific where their interfaces and behaviour differ.

## 5. Backend Architecture

**Technology:** Java 21 and Spring Boot.

TravelBridge will initially use a modular monolith architecture.

This means the backend will be one deployable application organised into independent functional modules.

### Backend Layers

| Layer | Responsibility |
|---|---|
| Controller | Receives HTTP requests and returns responses. |
| Service | Contains application business logic. |
| Repository | Handles database operations. |
| Entity | Represents persistent database records. |
| DTO | Defines request and response data structures. |
| Security | Handles authentication and access control. |

### Backend Modules

- Authentication and Users.
- User Preferences.
- Destination Management.
- Trip and Itinerary Management.
- Expense Management.
- Translation and Phrasebook.
- Offline Synchronisation.
- Business and QR Management.
- Notifications.
- Support.
- Administration.

Modules should communicate through clearly defined interfaces rather than depending unnecessarily on each other's internal implementation.

## 6. Database Architecture

TravelBridge will use two main database systems.

### 6.1 MySQL – Central Database

MySQL will store persistent application data, including:

- User accounts and preferences.
- Destinations and attractions.
- Trips and itineraries.
- Expenses.
- Language and phrasebook information.
- Business profiles.
- Notifications.
- Support records.
- Synchronisation metadata.

### 6.2 SQLite – Mobile Local Database

SQLite will support offline functionality on mobile devices.

It will store permitted locally available information, including:

- Downloaded destination guides.
- Saved itineraries.
- Locally recorded expenses.
- Downloaded phrasebook data.
- Pending synchronisation operations.
- Essential emergency information.

The local database will not replace MySQL as the central source of application data.

### 6.3 File Storage

Images, document attachments, and other larger files will use appropriate object storage rather than storing binary files directly in ordinary MySQL records.

MySQL will maintain the associated metadata and access information.

## 7. Authentication and Security Architecture

Security will be implemented using Spring Security and JWT-based authentication.

### Authentication Flow

1. User submits registration or login information.
2. Backend validates the request.
3. Passwords are securely hashed and verified.
4. Backend issues authentication tokens.
5. Client uses the access token for authorised API requests.
6. Refresh token mechanisms manage longer-lived sessions.
7. Logout and token revocation invalidate the relevant session credentials.

### Security Principles

- Never store plain-text passwords.
- Use HTTPS for network communication.
- Protect API keys and credentials.
- Apply role-based access control.
- Validate all incoming requests.
- Verify resource ownership.
- Restrict access to private documents.
- Store mobile credentials securely.
- Avoid exposing sensitive information in application logs.

## 8. Offline-First Architecture

Offline access is one of the central design principles of TravelBridge.

The mobile application will use a local-first data access approach.

### Offline Data Flow

```mermaid
flowchart TD
    A[User Action] --> B[Mobile Application]
    B --> C[Repository Layer]
    C --> D[SQLite Database]
    C --> E[Sync Queue]

    E --> F{Internet Available?}

    F -->|No| G[Keep Operation Pending]
    G --> E

    F -->|Yes| H[Spring Boot REST API]
    H --> I[Validation and Processing]
    I --> J[(MySQL Database)]
    J --> K[Sync Response]
    K --> D
```

### Synchronisation Principles

- Assign unique operation IDs.
- Maintain a persistent synchronisation queue.
- Retry failed operations safely.
- Use idempotent processing to prevent duplicate operations.
- Detect conflicting updates.
- Track synchronisation status.
- Preserve locally created data until safely synchronised.
- Validate user permissions on the server.

Offline access will only be available for previously downloaded or locally stored information.

First-time registration and login require internet connectivity.

## 9. REST API Communication

Frontend applications will communicate with the backend through REST APIs over HTTPS.

### API Standards

- Use JSON for request and response payloads.
- Use resource-oriented endpoint names.
- Follow consistent HTTP methods.
- Version APIs using `/api/v1`.
- Validate request data.
- Return appropriate HTTP status codes.
- Use consistent error response structures.
- Apply authentication and authorisation checks.

### Example Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | Authenticate a user |
| GET | `/api/v1/users/me` | Retrieve user profile |
| GET | `/api/v1/destinations` | Browse destinations |
| POST | `/api/v1/trips` | Create a trip |
| GET | `/api/v1/trips` | Retrieve user trips |
| POST | `/api/v1/trips/{id}/expenses` | Record an expense |

These are planned API contracts and will be refined during implementation.

## 10. External Service Architecture

TravelBridge may integrate with external providers for:

| Service | Purpose |
|---|---|
| Maps | Maps, navigation and location information |
| Translation | Multilingual text translation |
| AI | Travel recommendations and assistance |
| Cloud Storage | Images and document attachments |
| Email | Account and service notifications |
| Push Notifications | Mobile travel notifications |

External services will be accessed through controlled backend integrations wherever appropriate.

Provider selection will consider cost, privacy, reliability, licensing, API limits, and offline capabilities.

## 11. Deployment Architecture

The planned production environment will contain:

- Web frontend hosting.
- Backend application hosting.
- Managed or hosted MySQL database.
- Cloud object storage.
- External service integrations.
- Android and iOS application distribution.

Separate environments will be maintained for:

1. Development.
2. Staging.
3. Production.

Environment-specific credentials and configuration will be stored securely outside the public source repository.

The final hosting provider and deployment services will be selected after evaluating cost and operational requirements.

## 12. Scalability and Performance

The initial architecture will prioritise simplicity and maintainability.

Planned optimisation techniques include:

- Database indexing.
- Pagination for large datasets.
- Efficient API queries.
- Caching frequently accessed information.
- Background processing for suitable tasks.
- Monitoring application performance.
- Horizontal scaling when justified by usage.

The initial backend will remain a modular monolith. Microservices will only be considered if future requirements justify the additional operational complexity.

## 13. Testing and Quality Assurance

The project will use multiple testing levels.

| Testing Type | Proposed Tools |
|---|---|
| Backend Unit Testing | JUnit, Mockito |
| Backend Integration Testing | Spring Boot Test |
| API Testing | Postman |
| Web Testing | Vitest, React Testing Library |
| Mobile Testing | Jest and suitable React Native testing tools |
| End-to-End Testing | Playwright and suitable mobile testing tools |
| Performance Testing | k6, when required |

Offline synchronisation, authentication, data integrity, and security will receive particular attention.

## 14. Monitoring, Logging and Backup

The production system will plan for:

- Structured application logs.
- Application health monitoring.
- Performance metrics.
- Error tracking.
- Database backups.
- Backup restoration testing.
- Operational alerts.
- Secure log management.

Sensitive credentials, tokens, and private user data must not be exposed through logs.

## 15. Key Architecture Decisions

| Decision | Selected Approach | Reason |
|---|---|---|
| Backend architecture | Modular monolith | Simpler initial development and maintenance |
| Main database | MySQL | Central relational data management |
| Mobile offline storage | SQLite | Local data access |
| Backend language | Java | Strong typing and Spring ecosystem |
| Web frontend | React | Component-based web development |
| Mobile frontend | React Native | Android and iOS development |
| Communication | REST APIs | Clear frontend/backend separation |
| Authentication | Spring Security + JWT | Secure API access |
| File storage | Object storage | Suitable handling of larger files |

## 16. Future Architecture Improvements

Potential future improvements include:

- Advanced offline translation models.
- Improved synchronisation strategies.
- Dedicated search infrastructure.
- Advanced analytics.
- More sophisticated caching.
- Background job processing.
- Service separation if justified by scale.
- Multi-region infrastructure where necessary.

These improvements will be introduced only when actual product requirements justify them.

## 17. Conclusion

The proposed TravelBridge architecture provides a foundation for building a maintainable, secure, multilingual, and offline-first travel platform.

The initial implementation will focus on a modular Spring Boot backend, React web application, React Native mobile application, MySQL central database, and SQLite-based mobile offline storage.

Architecture decisions will be reviewed as implementation progresses and real user requirements become clearer.

---

**Document:** System Architecture

**Project:** TravelBridge

**Status:** Designed – Implementation Pending