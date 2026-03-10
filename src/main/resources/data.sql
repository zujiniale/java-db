-- Idempotent seed data — safe to run on every startup

-- Roles
INSERT INTO roles (name, description)
SELECT 'ROLE_USER', 'Standard user role'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'ROLE_USER');

INSERT INTO roles (name, description)
SELECT 'ROLE_ADMIN', 'Administrator role with full access'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'ROLE_ADMIN');

INSERT INTO roles (name, description)
SELECT 'ROLE_MODERATOR', 'Moderator role with limited admin access'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'ROLE_MODERATOR');

-- Users (password: password123)
INSERT INTO users (username, email, password, is_active, created_at, updated_at)
SELECT 'admin', 'admin@example.com',
       '$2a$10$fPwaXvjrvV9tXSWrKrjc1.8zFIZ5t2jQ/BqOo69Zm2nrdlw.DNvH.',
       true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin');

INSERT INTO users (username, email, password, is_active, created_at, updated_at)
SELECT 'user1', 'user1@example.com',
       '$2a$10$fPwaXvjrvV9tXSWrKrjc1.8zFIZ5t2jQ/BqOo69Zm2nrdlw.DNvH.',
       true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'user1');

INSERT INTO users (username, email, password, is_active, created_at, updated_at)
SELECT 'user2', 'user2@example.com',
       '$2a$10$fPwaXvjrvV9tXSWrKrjc1.8zFIZ5t2jQ/BqOo69Zm2nrdlw.DNvH.',
       true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'user2');

-- Role assignments (only if user exists and role not already assigned)
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.username = 'admin' AND r.name = 'ROLE_ADMIN'
AND NOT EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_id = r.id
);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.username = 'user1' AND r.name = 'ROLE_USER'
AND NOT EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_id = r.id
);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.username = 'user2' AND r.name = 'ROLE_USER'
AND NOT EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_id = r.id
);
