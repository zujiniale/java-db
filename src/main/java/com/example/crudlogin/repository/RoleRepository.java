





package com.example.crudlogin.repository;

import com.example.crudlogin.model.ERole;
import com.example.crudlogin.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for Role entity.
 * Extends JpaRepository to provide CRUD operations and custom query methods.
 */
@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

    /**
     * Find a role by its name.
     *
     * @param name the role name (ERole enum)
     * @return an Optional containing the role if found
     */
    Optional<Role> findByName(ERole name);
}



