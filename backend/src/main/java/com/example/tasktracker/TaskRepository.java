
package com.example.tasktracker;


import jakarta.persistence.*;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
}
