package com.example.kanban.controller;

import com.example.kanban.model.Task;
import com.example.kanban.repository.TaskRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public List<Task> getAll() {
        return taskRepository.findAllByOrderByPositionAsc();
    }

    @PostMapping
    public ResponseEntity<Task> create(@RequestBody Task task) {
        Task saved = taskRepository.save(task);
        return ResponseEntity.status(201).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> update(@PathVariable Long id, @RequestBody Task updates) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setTitle(updates.getTitle());
                    task.setDescription(updates.getDescription());
                    task.setStatus(updates.getStatus());
                    task.setPosition(updates.getPosition());
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Task> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return taskRepository.findById(id)
                .map(task -> {
                    if (body.containsKey("status")) {
                        task.setStatus((String) body.get("status"));
                    }
                    if (body.containsKey("position")) {
                        task.setPosition(((Number) body.get("position")).intValue());
                    }
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        taskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
