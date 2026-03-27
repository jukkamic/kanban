(function () {
    'use strict';

    // === API ===

    const api = {
        async getTasks() {
            const res = await fetch('/api/tasks');
            return res.json();
        },
        async createTask(title, description, status, position) {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description, status, position })
            });
            return res.json();
        },
        async updateTaskStatus(id, status, position) {
            const res = await fetch('/api/tasks/' + id + '/status', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, position })
            });
            return res.json();
        },
        async deleteTask(id) {
            await fetch('/api/tasks/' + id, { method: 'DELETE' });
        },

        async getTodos() {
            const res = await fetch('/api/todos');
            return res.json();
        },
        async createTodo(text) {
            const res = await fetch('/api/todos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            return res.json();
        },
        async toggleTodo(id) {
            const res = await fetch('/api/todos/' + id + '/toggle', {
                method: 'PATCH'
            });
            return res.json();
        },
        async deleteTodo(id) {
            await fetch('/api/todos/' + id, { method: 'DELETE' });
        },

        async getNotes() {
            const res = await fetch('/api/notes');
            return res.json();
        },
        async createNote(title, content) {
            const res = await fetch('/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content })
            });
            return res.json();
        },
        async updateNote(id, title, content) {
            const res = await fetch('/api/notes/' + id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content })
            });
            return res.json();
        },
        async deleteNote(id) {
            await fetch('/api/notes/' + id, { method: 'DELETE' });
        }
    };

    // === RENDER ===

    function renderBoard(tasks) {
        const groups = { TODO: [], IN_PROGRESS: [], COMPLETE: [] };
        tasks.forEach(function (t) {
            if (groups[t.status]) {
                groups[t.status].push(t);
            }
        });

        Object.keys(groups).forEach(function (status) {
            groups[status].sort(function (a, b) { return a.position - b.position; });
        });

        var todoCards = document.getElementById('todo-cards');
        var inprogressCards = document.getElementById('inprogress-cards');
        var completeCards = document.getElementById('complete-cards');

        todoCards.innerHTML = '';
        inprogressCards.innerHTML = '';
        completeCards.innerHTML = '';

        groups.TODO.forEach(function (t) { todoCards.appendChild(createTaskCard(t)); });
        groups.IN_PROGRESS.forEach(function (t) { inprogressCards.appendChild(createTaskCard(t)); });
        groups.COMPLETE.forEach(function (t) { completeCards.appendChild(createTaskCard(t)); });

        document.getElementById('count-todo').textContent = groups.TODO.length;
        document.getElementById('count-inprogress').textContent = groups.IN_PROGRESS.length;
        document.getElementById('count-complete').textContent = groups.COMPLETE.length;
    }

    function createTaskCard(task) {
        var card = document.createElement('div');
        card.className = 'task-card';
        card.dataset.id = task.id;

        var header = document.createElement('div');
        header.className = 'card-header';

        var title = document.createElement('span');
        title.className = 'card-title';
        title.textContent = task.title;

        var del = document.createElement('button');
        del.className = 'card-delete';
        del.title = 'delete';
        del.innerHTML = '&times;';
        del.addEventListener('click', function () {
            api.deleteTask(task.id).then(refreshTasks);
        });

        header.appendChild(title);
        header.appendChild(del);
        card.appendChild(header);

        if (task.description) {
            var desc = document.createElement('p');
            desc.className = 'card-desc';
            desc.textContent = task.description;
            card.appendChild(desc);
        }

        return card;
    }

    function renderTodoList(todos) {
        var list = document.getElementById('todo-list');
        list.innerHTML = '';

        todos.forEach(function (todo) {
            var li = document.createElement('li');
            li.className = 'todo-item';
            li.dataset.id = todo.id;

            var check = document.createElement('button');
            check.className = 'todo-check' + (todo.completed ? ' checked' : '');
            check.innerHTML = '&#10003;';
            check.addEventListener('click', function () {
                api.toggleTodo(todo.id).then(refreshTodos);
            });

            var text = document.createElement('span');
            text.className = 'todo-text' + (todo.completed ? ' completed' : '');
            text.textContent = todo.text;

            var del = document.createElement('button');
            del.className = 'todo-delete';
            del.innerHTML = '&times;';
            del.addEventListener('click', function () {
                api.deleteTodo(todo.id).then(refreshTodos);
            });

            li.appendChild(check);
            li.appendChild(text);
            li.appendChild(del);
            list.appendChild(li);
        });
    }

    function renderNotes(notes) {
        var list = document.getElementById('notes-list');
        list.innerHTML = '';

        notes.forEach(function (note) {
            var card = document.createElement('div');
            card.className = 'note-card';
            card.dataset.id = note.id;

            var header = document.createElement('div');
            header.className = 'note-card-header';

            var title = document.createElement('span');
            title.className = 'note-title';
            title.textContent = note.title;

            var actions = document.createElement('div');
            actions.className = 'note-actions';

            var editBtn = document.createElement('button');
            editBtn.className = 'note-edit';
            editBtn.textContent = 'edit';
            editBtn.addEventListener('click', function () {
                document.getElementById('note-title-input').value = note.title;
                document.getElementById('note-content-input').value = note.content || '';
                document.getElementById('note-form').dataset.editingId = note.id;
                document.getElementById('note-submit-btn').textContent = 'update';
                document.getElementById('note-title-input').focus();
            });

            var delBtn = document.createElement('button');
            delBtn.className = 'note-delete';
            delBtn.innerHTML = '&times;';
            delBtn.addEventListener('click', function () {
                api.deleteNote(note.id).then(function () {
                    clearNoteForm();
                    refreshNotes();
                });
            });

            actions.appendChild(editBtn);
            actions.appendChild(delBtn);
            header.appendChild(title);
            header.appendChild(actions);
            card.appendChild(header);

            if (note.content) {
                var content = document.createElement('p');
                content.className = 'note-content';
                content.textContent = note.content;
                card.appendChild(content);
            }

            list.appendChild(card);
        });
    }

    // === SORTABLE ===

    function initSortable() {
        var containers = document.querySelectorAll('.card-list');
        containers.forEach(function (container) {
            Sortable.create(container, {
                group: 'kanban',
                animation: 150,
                ghostClass: 'sortable-ghost',
                dragClass: 'sortable-drag',
                onEnd: function (evt) {
                    var newStatus = evt.to.closest('.kanban-column').dataset.status;
                    var cards = evt.to.querySelectorAll('.task-card');

                    // Update positions for all cards in the target column
                    var updates = [];
                    cards.forEach(function (card, index) {
                        var id = parseInt(card.dataset.id, 10);
                        updates.push(api.updateTaskStatus(id, newStatus, index));
                    });

                    // Also re-index source column if different from target
                    if (evt.from !== evt.to) {
                        var sourceCards = evt.from.querySelectorAll('.task-card');
                        var sourceStatus = evt.from.closest('.kanban-column').dataset.status;
                        sourceCards.forEach(function (card, index) {
                            var id = parseInt(card.dataset.id, 10);
                            updates.push(api.updateTaskStatus(id, sourceStatus, index));
                        });
                    }

                    Promise.all(updates).then(function () {
                        refreshTasks();
                    });
                }
            });
        });
    }

    // === REFRESH ===

    function refreshTasks() {
        return api.getTasks().then(renderBoard);
    }

    function refreshTodos() {
        return api.getTodos().then(renderTodoList);
    }

    function refreshNotes() {
        return api.getNotes().then(renderNotes);
    }

    function clearNoteForm() {
        document.getElementById('note-title-input').value = '';
        document.getElementById('note-content-input').value = '';
        delete document.getElementById('note-form').dataset.editingId;
        document.getElementById('note-submit-btn').textContent = 'save note';
    }

    // === EVENT HANDLERS ===

    // Task modal
    document.querySelectorAll('.add-card-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.getElementById('task-status-input').value = btn.dataset.status;
            document.getElementById('task-title-input').value = '';
            document.getElementById('task-desc-input').value = '';
            document.getElementById('task-modal').style.display = '';
            document.getElementById('task-title-input').focus();
        });
    });

    document.getElementById('task-cancel').addEventListener('click', function () {
        document.getElementById('task-modal').style.display = 'none';
    });

    document.getElementById('task-modal').addEventListener('click', function (e) {
        if (e.target === this) {
            this.style.display = 'none';
        }
    });

    document.getElementById('task-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var title = document.getElementById('task-title-input').value.trim();
        var desc = document.getElementById('task-desc-input').value.trim();
        var status = document.getElementById('task-status-input').value;

        if (!title) return;

        // Count existing cards in the target column to determine position
        var column = document.querySelector('.kanban-column[data-status="' + status + '"]');
        var count = column.querySelectorAll('.task-card').length;

        api.createTask(title, desc || null, status, count).then(function () {
            document.getElementById('task-modal').style.display = 'none';
            refreshTasks();
        });
    });

    // Todo form
    document.getElementById('todo-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var input = document.getElementById('todo-input');
        var text = input.value.trim();
        if (!text) return;

        api.createTodo(text).then(function () {
            input.value = '';
            refreshTodos();
        });
    });

    // Note form
    document.getElementById('note-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var titleInput = document.getElementById('note-title-input');
        var contentInput = document.getElementById('note-content-input');
        var title = titleInput.value.trim();
        var content = contentInput.value.trim();

        if (!title) return;

        var editingId = this.dataset.editingId;

        if (editingId) {
            api.updateNote(parseInt(editingId, 10), title, content).then(function () {
                clearNoteForm();
                refreshNotes();
            });
        } else {
            api.createNote(title, content).then(function () {
                clearNoteForm();
                refreshNotes();
            });
        }
    });

    // Keyboard shortcut to close modal
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.getElementById('task-modal').style.display = 'none';
        }
    });

    // === INIT ===

    async function init() {
        initSortable();
        await Promise.all([refreshTasks(), refreshTodos(), refreshNotes()]);
    }

    document.addEventListener('DOMContentLoaded', init);
})();
