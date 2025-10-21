# smart-inventory

1. Smart Inventory Management Platform (B2B SaaS)

A cloud-based inventory system for small retail shops that tracks stock, predicts restock needs, and syncs across branches.


The application is built using a microservice architecture with the following components
- Auth Service: Manages user authentication and authorization.
- Product Service: Manages product catalog.
- Inventory Service: Tracks stock levels and emits low stock alerts.
- Invoice Service: Generates invoices and emits invoice generated events.
- Notification Service: Sends email/SMS/WebSocket notifications.


Note: This application is a conceptual demonstration of a microservice architecture with multiple database integrations, Kafka messaging, and Redis caching. It is not intended for production use without further development, security hardening, and testing.

System Design Challenges:
- Decoupling services for independent scalability and deployment.
- Ensuring data consistency across services with eventual consistency patterns.


Todo: 
 - Implement role-based access control (RBAC) in Auth Service.
 - Use case implementation for GraphQL API Gateway.
 - Dockerize all services for easy deployment
 - Caching for product lookups (Redis) 
 - Using grpc for inter-service communication where applicable. (think use case about this)
 - Notification service (email/SMS/WebSocket)