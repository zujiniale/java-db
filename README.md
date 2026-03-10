# Java CRUD Login System

A secure, scalable, and efficient Java CRUD Login System built with Spring Boot, Spring Security, and JWT.

## Project Structure

The project follows a standard Maven layered architecture:

```
crudlogin
├── src
│   ├── main
│   │   ├── java
│   │   │   └── com
│   │   │       └── example
│   │   │           └── crudlogin
│   │   │               ├── JavaCrudLoginApplication.java  # Main Application
│   │   │               ├── config                       # Security Configuration
│   │   │               │   └── SecurityConfig.java
│   │   │               ├── controller                   # REST Controllers
│   │   │               │   ├── AuthController.java
│   │   │               │   └── UserController.java
│   │   │               ├── dto                          # Data Transfer Objects
│   │   │               │   ├── JwtResponse.java
│   │   │               │   ├── LoginRequest.java
│   │   │               │   └── UserDto.java
│   │   │               ├── model                        # JPA Entities
│   │   │               │   ├── ERole.java
│   │   │               │   ├── Role.java
│   │   │               │   └── User.java
│   │   │               ├── repository                   # Spring Data Repositories
│   │   │               │   ├── RoleRepository.java
│   │   │               │   └── UserRepository.java
│   │   │               ├── security                     # Security Components
│   │   │               │   ├── CustomUserDetailsService.java
│   │   │               │   ├── JwtTokenFilter.java
│   │   │               │   └── JwtTokenProvider.java
│   │   │               └── service                      # Business Logic
│   │   │                   └── UserService.java
│   │   └── resources
│   │       ├── application.yml                          # Configuration
│   │       └── data.sql                                 # Initial Data
├── pom.xml                                              # Maven Dependencies
└── CHANGELOG.md                                         # Project History
```

## Features

- **JWT Authentication**: Secure stateless authentication using JSON Web Tokens.
- **Role-Based Access Control**: Different access levels for USER and ADMIN roles.
- **CRUD Operations**: Full Create, Read, Update, and Delete functionality for users.
- **H2 Database**: In-memory database for easy development and testing.
- **Validation**: Input validation using Hibernate Validator.
- **Lombok**: Reduced boilerplate code using Lombok annotations.

## Getting Started

1. Clone the repository.
2. Run `mvn clean install` to build the project.
3. Run `mvn spring-boot:run` to start the application.
4. Access the H2 console at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:testdb`).

## API Endpoints

### Authentication
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login and receive a JWT token.

### Users
- `GET /api/users`: Get all users (Admin only).
- `GET /api/users/{id}`: Get user by ID.
- `PUT /api/users/{id}`: Update user.
- `DELETE /api/users/{id}`: Delete user (Admin only).
