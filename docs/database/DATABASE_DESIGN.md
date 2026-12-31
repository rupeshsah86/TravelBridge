# TravelBridge – Database Design

**Project:** TravelBridge  
**Database:** MySQL  
**Mobile Local Database:** SQLite  
**Status:** Designed – Implementation Pending

---

## 1. Introduction

This document describes the planned database structure for TravelBridge.

The database is designed to support user accounts, destination discovery, trip planning, expense management, multilingual communication, local businesses, notifications, support, offline synchronisation and administration.

MySQL will serve as the central database. SQLite will store selected data locally on mobile devices to support offline functionality.

## 2. Database Design Principles

- Use primary keys to uniquely identify records.
- Use foreign keys to maintain relationships between tables.
- Use unique constraints to prevent duplicate records.
- Use appropriate indexes for frequently searched columns.
- Use `DECIMAL` for financial values.
- Store timestamps for important record changes.
- Never store plain-text passwords.
- Keep actual uploaded files in object storage and store their metadata in MySQL.
- Store only the data required for offline access in mobile SQLite.

## 3. Database Modules and Tables

The planned database contains 41 tables across 10 functional modules.

### 3.1 Authentication and User Management

| Table | Purpose |
|---|---|
| users | Stores user account information. |
| roles | Stores application roles. |
| user_roles | Connects users with their roles. |
| user_profiles | Stores additional profile information. |
| user_preferences | Stores travel and application preferences. |
| languages | Stores supported language information. |
| user_languages | Stores languages selected by users. |

Important relationships:
- One user can have one profile.
- One user can have one preference record.
- One user can have multiple roles.
- One user can select multiple languages.

Supported roles:
- TRAVELLER
- BUSINESS_OWNER
- CONTENT_ADMIN
- SUPER_ADMIN

Passwords must be stored using a secure password-hashing algorithm.

### 3.2 Destination Management

| Table | Purpose |
|---|---|
| destinations | Stores destination information. |
| attractions | Stores attractions belonging to destinations. |
| destination_images | Stores destination image metadata. |
| attraction_opening_hours | Stores attraction opening schedules. |
| attraction_fees | Stores attraction entry fees. |
| destination_translations | Stores translated destination content. |

Important relationships:
- One destination can contain multiple attractions.
- One destination can have multiple images.
- One attraction can have multiple opening-hour records and fee records.
- Destination translations connect destinations with languages.

Destination information should include its location, description, publication status and verification information.

### 3.3 Trip and Itinerary Management

| Table | Purpose |
|---|---|
| trips | Stores user-created trips. |
| trip_destinations | Connects trips with multiple destinations. |
| itinerary_items | Stores activities and planned visits. |
| trip_members | Supports future collaborative trips. |

Important relationships:
- One user can create multiple trips.
- One trip can include multiple destinations.
- One trip can contain multiple itinerary items.
- One trip can have multiple members.

A trip may cover several destinations, so destination information is maintained through `trip_destinations`.

### 3.4 Expense Management

| Table | Purpose |
|---|---|
| expense_categories | Stores expense categories. |
| expenses | Stores individual trip expenses. |

Example expense categories:
- Accommodation
- Food
- Transportation
- Shopping
- Activities
- Emergency

Use `DECIMAL` for monetary amounts. Preserve the original currency when recording expenses.

### 3.5 Multilingual Phrasebook

| Table | Purpose |
|---|---|
| phrase_categories | Stores phrase categories. |
| phrases | Stores original phrases. |
| phrase_translations | Stores translated phrases. |
| user_saved_phrases | Stores phrases saved by users. |

Example categories:
- Greetings
- Transportation
- Food
- Accommodation
- Medical emergencies
- Directions

Phrase translations connect each phrase with its target language.

Frequently used phrases can be downloaded into SQLite for offline access.

### 3.6 Local Business Management

| Table | Purpose |
|---|---|
| businesses | Stores local business profiles. |
| business_services | Stores services offered by businesses. |
| business_languages | Stores languages supported by businesses. |
| business_qr_codes | Stores QR code token information. |
| business_translations | Stores translated business information. |

Business verification statuses:
- PENDING
- VERIFIED
- REJECTED
- SUSPENDED

QR tokens must be unpredictable and unique.

### 3.7 Notifications

| Table | Purpose |
|---|---|
| notifications | Stores notification information. |
| notification_preferences | Stores user notification settings. |
| user_devices | Stores registered device information. |
| notification_deliveries | Tracks notification delivery status. |

Device tokens must be treated as sensitive information.

### 3.8 Customer Support

| Table | Purpose |
|---|---|
| support_tickets | Stores user support requests. |
| ticket_messages | Stores messages belonging to tickets. |
| ticket_attachments | Stores attachment metadata. |

Actual attachment files should be stored in object storage rather than directly inside MySQL.

### 3.9 Offline Synchronisation

| Table | Purpose |
|---|---|
| sync_operations | Tracks operations waiting to synchronise or already synchronised. |
| sync_device_state | Tracks synchronisation progress for each device. |

Important considerations:
- Every sync operation should have a unique operation UUID.
- Repeated requests must not create duplicate records.
- Failed operations should be retryable.
- Conflicts must be detected and handled.
- Device synchronisation progress should be tracked.

### 3.10 Administration and Content Management

| Table | Purpose |
|---|---|
| content_reviews | Tracks content review activities. |
| audit_logs | Records important administrative actions. |
| content_reports | Stores reports about potentially incorrect content. |
| content_sources | Tracks information sources and verification dates. |

Never store passwords, access tokens or other secrets in audit logs.

## 4. Important Database Relationships

The main relationships include:

- `users` → `user_profiles`: One-to-One.
- `users` → `user_preferences`: One-to-One.
- `users` → `roles`: Many-to-Many through `user_roles`.
- `users` → `trips`: One-to-Many.
- `destinations` → `attractions`: One-to-Many.
- `trips` → `trip_destinations`: One-to-Many.
- `destinations` → `trip_destinations`: One-to-Many.
- `trips` → `itinerary_items`: One-to-Many.
- `trips` → `expenses`: One-to-Many.
- `phrases` → `phrase_translations`: One-to-Many.
- `businesses` → `business_services`: One-to-Many.

These relationships will be implemented using primary and foreign keys.

## 5. Primary Keys and Foreign Keys

**Primary Key (PK):** Uniquely identifies each record in a table.

**Foreign Key (FK):** Connects a record to another table and helps maintain referential integrity.

Most tables will use a `BIGINT` primary key. Some relationship tables will use composite primary keys.

Example:

`user_roles`

- `user_id` – Foreign key referencing `users`.
- `role_id` – Foreign key referencing `roles`.
- Combined primary key: (`user_id`, `role_id`).

## 6. Important Constraints

Recommended unique constraints include:

- `users.email`
- `roles.role_name`
- `languages.language_code`
- `user_roles(user_id, role_id)`
- `user_languages(user_id, language_id)`
- `phrase_translations(phrase_id, language_id)`
- `user_saved_phrases(user_id, phrase_id)`
- `business_languages(business_id, language_id)`
- `business_translations(business_id, language_id)`
- `destination_translations(destination_id, language_id)`
- `trip_members(trip_id, user_id)`
- `notification_preferences.user_id`
- `business_qr_codes.token`

These constraints help prevent duplicate records.

## 7. Indexing Strategy

Indexes will be added to frequently searched and filtered columns.

Potential indexes include:

- `users.email`
- `trips.user_id`
- `trips.start_date`
- `destinations.country`
- `destinations.state`
- `attractions.destination_id`
- `expenses.trip_id`
- `expenses.user_id`
- `notifications.user_id`
- `businesses.verification_status`

Indexes will be reviewed after query patterns and application performance are measured.

## 8. Data Types and Storage Decisions

| Data | Recommended Type |
|---|---|
| Primary identifiers | BIGINT |
| Names | VARCHAR |
| Descriptions | TEXT |
| Email addresses | VARCHAR |
| Password hashes | VARCHAR |
| Money | DECIMAL |
| Latitude and longitude | DECIMAL |
| Dates | DATE |
| Times | TIME |
| Timestamps | DATETIME |
| Active status | BOOLEAN |
| Structured metadata | JSON where appropriate |

MySQL will store structured application data. Object storage will hold uploaded images and documents.

## 9. Offline Database Architecture

The mobile application will use SQLite to store selected information locally.

Potential offline data:
- Saved trips.
- Itinerary items.
- Downloaded destination guides.
- Expense records.
- Phrasebook translations.
- Essential emergency information.

When connectivity returns, the mobile application will synchronise eligible changes with the Spring Boot backend.

The backend will validate changes before updating MySQL.

## 10. Data Security

- Hash passwords securely.
- Restrict access using authentication and role-based authorization.
- Validate user ownership before accessing or modifying personal records.
- Protect private documents and device tokens.
- Use encrypted HTTPS communication.
- Avoid storing unnecessary sensitive personal information.
- Never commit database credentials to GitHub.
- Use environment variables for local configuration and secrets management for deployment.

## 11. Future Improvements

Possible improvements include:

- Database migration management using Flyway.
- More advanced geographical queries.
- Improved reporting and analytics.
- Database read replicas if required.
- Archiving old notification and audit records.
- Advanced offline conflict resolution.

## 12. Final Design Status

The database structure has been designed at the planning level.

The 41 planned tables cover the major functional modules of TravelBridge.

The actual MySQL schema, constraints, indexes, migrations and relationships will be implemented and tested during backend development.

**Status: Database Design Completed – Implementation Pending.**git status
