# TravelBridge – REST API Design

**Project:** TravelBridge  
**API Architecture:** REST  
**Backend:** Java 21 + Spring Boot  
**Communication:** HTTPS  
**Data Format:** JSON  
**API Version:** v1  
**Status:** Designed – Implementation Pending

---

## 1. Introduction

This document defines the planned REST API structure for TravelBridge.

The APIs will allow the React web application and React Native mobile application to communicate with the Spring Boot backend.

The backend will validate requests, enforce authentication and authorization, process business logic and interact with MySQL.

## 2. API Architecture

The communication flow:

1. User interacts with the web or mobile application.
2. Frontend sends an HTTP request.
3. Spring Boot receives the request.
4. Controller validates and forwards it to the service layer.
5. Service executes business logic.
6. Repository communicates with MySQL.
7. Backend returns a JSON response.

## 3. API Conventions

### Base URL

Development example:

`http://localhost:8080/api/v1`

Production example:

`https://api.travelbridge.example/api/v1`

The production hostname is a placeholder and has not been selected.

### HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources. |
| POST | Create resources or execute an operation. |
| PUT | Replace a resource or complete collection. |
| PATCH | Partially update a resource. |
| DELETE | Delete a resource. |

### Naming Conventions

- Use plural resource names.
- Use lowercase paths.
- Separate words using hyphens where necessary.
- Use path parameters for resource identifiers.
- Use query parameters for filtering, sorting and pagination.

Examples:

- `/destinations`
- `/trips`
- `/expenses`
- `/users/me`

### Response Format

Successful responses should use consistent JSON structures.

Example:

`GET /api/v1/destinations/101`

```json
{
  "success": true,
  "data": {
    "destinationId": 101,
    "name": "Ooty",
    "state": "Tamil Nadu",
    "country": "India"
  },
  "message": "Destination retrieved successfully"
}
```

Error responses should follow a consistent structure.

## 4. Authentication APIs

Base path: `/api/v1/auth`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register` | Register a new user. |
| POST | `/login` | Authenticate a user. |
| POST | `/logout` | End a user session. |
| POST | `/refresh` | Refresh authentication tokens. |

Security considerations:

- Hash passwords securely.
- Issue short-lived access tokens.
- Use refresh-token rotation and revocation.
- Store mobile refresh tokens securely.
- Protect authenticated endpoints.

## 5. User and Preference APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me` | Retrieve the current user profile. |
| PATCH | `/users/me` | Update profile information. |
| GET | `/preferences/me` | Retrieve user preferences. |
| PATCH | `/preferences/me` | Update preferences. |
| GET | `/languages` | Retrieve supported languages. |
| GET | `/users/me/languages` | Retrieve selected languages. |
| PUT | `/users/me/languages` | Replace selected languages. |

## 6. Destination APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/destinations` | Retrieve destinations. |
| GET | `/destinations/{id}` | Retrieve destination details. |
| GET | `/destinations/{id}/attractions` | Retrieve attractions. |
| GET | `/attractions/{id}` | Retrieve attraction details. |
| POST | `/admin/destinations` | Create a destination. |
| PATCH | `/admin/destinations/{id}` | Update destination information. |

Possible query parameters:

- `country`
- `state`
- `city`
- `category`
- `page`
- `size`
- `sort`

Only authorised content administrators can manage destination content.

## 7. Trip and Itinerary APIs

Base path: `/api/v1/trips`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips` | Retrieve the user's trips. |
| POST | `/trips` | Create a trip. |
| GET | `/trips/{id}` | Retrieve trip details. |
| PATCH | `/trips/{id}` | Update trip information. |
| DELETE | `/trips/{id}` | Delete a trip. |
| GET | `/trips/{id}/destinations` | Retrieve trip destinations. |
| POST | `/trips/{id}/destinations` | Add a destination. |
| GET | `/trips/{id}/itinerary-items` | Retrieve itinerary items. |
| POST | `/trips/{id}/itinerary-items` | Add an itinerary item. |
| PATCH | `/trips/{id}/itinerary-items/{itemId}` | Update an itinerary item. |
| DELETE | `/trips/{id}/itinerary-items/{itemId}` | Remove an itinerary item. |

Future collaboration endpoints may support trip members and permissions.

## 8. Expense Management APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips/{id}/expenses` | Retrieve trip expenses. |
| POST | `/trips/{id}/expenses` | Add an expense. |
| GET | `/expenses/{id}` | Retrieve expense details. |
| PATCH | `/expenses/{id}` | Update an expense. |
| DELETE | `/expenses/{id}` | Delete an expense. |
| GET | `/trips/{id}/budget-summary` | Retrieve budget summary. |
| GET | `/expense-categories` | Retrieve expense categories. |

Financial values must preserve their original currency. Any currency conversion should also retain the exchange rate and conversion timestamp.

## 9. Translation and Phrasebook APIs

### Translation

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/languages` | Retrieve supported languages. |
| POST | `/translations/text` | Translate text. |

Future capabilities may include speech recognition, text-to-speech and conversation translation.

### Phrasebook

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/phrase-categories` | Retrieve phrase categories. |
| GET | `/phrases` | Retrieve phrases. |
| GET | `/phrases/{id}` | Retrieve phrase details. |
| GET | `/users/me/saved-phrases` | Retrieve saved phrases. |
| POST | `/users/me/saved-phrases` | Save a phrase. |
| DELETE | `/users/me/saved-phrases/{id}` | Remove a saved phrase. |
| GET | `/offline/packs/phrasebook` | Retrieve phrasebook download data. |

Offline phrasebook data will be stored locally in SQLite.

## 10. Offline and Synchronisation APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/offline/packs` | Retrieve available offline packs. |
| GET | `/offline/packs/{id}` | Retrieve offline pack information. |
| POST | `/sync/operations` | Submit queued offline operations. |
| GET | `/sync/status` | Retrieve synchronisation status. |
| GET | `/sync/changes` | Retrieve changes since a sync cursor. |
| POST | `/sync/devices` | Register a device for synchronisation. |

Important rules:

- Each operation should have a unique UUID.
- Repeated operations must not create duplicate records.
- The backend must validate every operation.
- Failed operations should support safe retries.
- Conflicts must be detected and handled.
- Synchronisation should not overwrite newer data without a defined conflict policy.

## 11. Safety and Emergency APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/safety/emergency-info` | Retrieve emergency information. |
| GET | `/safety/services` | Retrieve emergency service information. |
| GET | `/safety/services/nearby` | Find nearby emergency services. |
| GET | `/users/me/emergency-contacts` | Retrieve emergency contacts. |
| PUT | `/users/me/emergency-contacts` | Update emergency contacts. |

Essential emergency information should be available offline when downloaded.

Live location sharing and online emergency alerts require connectivity and appropriate permissions.

## 12. Travel Document APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me/documents` | Retrieve document metadata. |
| POST | `/users/me/documents` | Upload a document. |
| GET | `/documents/{id}` | Retrieve document details. |
| GET | `/documents/{id}/download` | Download an authorised document. |
| PATCH | `/documents/{id}` | Update document metadata. |
| DELETE | `/documents/{id}` | Delete a document. |

Files should be stored in secure object storage. MySQL stores metadata.

Documents must never be publicly accessible by default.

## 13. Local Business and QR APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/businesses` | Register a business. |
| GET | `/businesses` | Discover businesses. |
| GET | `/businesses/{id}` | Retrieve business details. |
| PATCH | `/businesses/{id}` | Update an authorised business profile. |
| GET | `/businesses/{id}/services` | Retrieve business services. |
| POST | `/businesses/{id}/qr-codes` | Generate a QR code token. |
| GET | `/qr/{token}` | Retrieve public QR-linked business information. |
| DELETE | `/businesses/{id}/qr-codes/{codeId}` | Deactivate a QR code. |

Business verification and owner permissions must be enforced by the backend.

## 14. AI Travel Assistant APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/ai/trip-plans` | Generate a suggested itinerary. |
| POST | `/ai/chat/sessions` | Create an assistant session. |
| POST | `/ai/chat/sessions/{id}/messages` | Send a message. |
| GET | `/ai/chat/sessions/{id}` | Retrieve session details. |

AI responses should be grounded in available destination data where possible.

The backend must protect external AI provider credentials. AI-generated travel information should be treated as suggestions, not guaranteed facts.

## 15. Notification APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/notifications` | Retrieve notifications. |
| PATCH | `/notifications/{id}` | Update notification status. |
| GET | `/notification-preferences/me` | Retrieve notification preferences. |
| PATCH | `/notification-preferences/me` | Update notification preferences. |
| POST | `/devices` | Register a device. |
| DELETE | `/devices/{id}` | Remove a registered device. |

Push notifications may use supported platform services such as FCM, APNs or Expo Push.

## 16. Customer Support APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/support/tickets` | Retrieve support tickets. |
| POST | `/support/tickets` | Create a support ticket. |
| GET | `/support/tickets/{id}` | Retrieve ticket details. |
| POST | `/support/tickets/{id}/messages` | Send a support message. |
| POST | `/support/tickets/{id}/attachments` | Upload an attachment. |

Only authorised users and support personnel should access ticket information.

## 17. Administration APIs

Administrative endpoints will be protected by role-based access control.

Potential endpoints:

- `/admin/users`
- `/admin/destinations`
- `/admin/businesses`
- `/admin/content-reviews`
- `/admin/content-reports`
- `/admin/audit-logs`

Administrative operations must be validated, authorised and audited.

## 18. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

## 19. Security and Validation

The backend must implement:

- Authentication using Spring Security.
- Authorization using roles and resource ownership.
- Request validation using Jakarta Bean Validation.
- Protection against SQL injection.
- Secure password hashing.
- HTTPS communication.
- Rate limiting for sensitive endpoints.
- Secure handling of access and refresh tokens.
- Safe error responses without exposing stack traces.
- Protection of private documents and personal information.

## 20. API Documentation and Testing

Planned tools:

- OpenAPI / Swagger for API documentation.
- Postman for manual API testing.
- JUnit for unit testing.
- Mockito for dependency mocking.
- Spring Boot Test for integration testing.

APIs should be tested for successful requests, invalid input, unauthorised access, missing resources, duplicate operations and offline synchronisation failures.

## 21. Final Design Status

The REST API structure has been planned for the main TravelBridge modules.

Endpoints, request and response DTOs, validation rules, security configuration and tests will be implemented during backend development.

**Status: API Design Completed – Implementation Pending.**