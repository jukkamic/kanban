package com.example.kanban.controller;

import com.example.kanban.model.Note;
import com.example.kanban.repository.NoteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteRepository noteRepository;

    public NoteController(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    @GetMapping
    public List<Note> getAll() {
        return noteRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Note> create(@RequestBody Map<String, String> body) {
        Note note = new Note(body.get("title"), body.get("content"));
        Note saved = noteRepository.save(note);
        return ResponseEntity.status(201).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> update(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return noteRepository.findById(id)
                .map(note -> {
                    if (body.containsKey("title")) {
                        note.setTitle(body.get("title"));
                    }
                    if (body.containsKey("content")) {
                        note.setContent(body.get("content"));
                    }
                    return ResponseEntity.ok(noteRepository.save(note));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        noteRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
