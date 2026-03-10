# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-03-07

### Added
- Initial project structure with Spring Boot, Spring Security, and JWT.
- User and Role entities with JPA mapping.
- Authentication and User controllers for REST API.
- JWT token generation and validation logic.
- Role-based access control (USER, ADMIN).
- H2 in-memory database configuration.
- Sample data for testing (admin and user accounts).

### Changed
- Restructured project into standard Maven directory layout (`src/main/java/com/example/crudlogin/...`).
- Organized classes into logical packages: `config`, `controller`, `dto`, `model`, `repository`, `security`, and `service`.
- Renamed `UserDTO` to `UserDto` for consistent naming conventions.
- Updated imports from `jakarta.*` to `javax.*` to match Spring Boot 2.7.x (Java 11) compatibility.
- Cleaned up source files by removing unnecessary headers and markers.
- Updated `README.md` with accurate project structure and documentation.

### Fixed
- Corrected package declarations in all Java files.
- Fixed missing imports in `SecurityConfig.java`.
- Resolved class name mismatches between `UserDto` and its usage in controllers and services.
- Cleaned up `application.yml` and `data.sql` formatting.

### Added
- Created `GUIDE.md` for project overview, structure, and development guidelines.
