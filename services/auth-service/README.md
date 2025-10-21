# Auth Service

Handles authentication, JWTs, and user management. Emits USER_CREATED events to Kafka.

Endpoints:
- POST /auth/register
- POST /auth/login
- GET /auth/me
