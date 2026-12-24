
class Note {
    constructor(content) {
        this.id = `note-${Date.now()}`;
        this.content = content;
        this.date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        
        const colors = ['amber', 'blue', 'emerald', 'rose', 'purple'];
        this.colorKey = colors[Math.floor(Math.random() * colors.length)];
        this.rotation = Math.floor(Math.random() * 6) - 3;
    }
}

class Task {
    constructor(text) {
        this.id = `task-${Date.now()}`;
        this.text = text;
        this.isDone = false;
    }
}


class ZenithApp {
    constructor() {
 
        this.notes = JSON.parse(localStorage.getItem('zenith_notes')) || [];
        this.tasks = JSON.parse(localStorage.getItem('zenith_tasks')) || [];
        this.currentView = 'notes';

        this.input = document.getElementById('mainInput');
        this.addBtn = document.getElementById('addBtn');
        this.noteView = document.getElementById('view-notes');
        this.taskView = document.getElementById('view-tasks');
        this.taskContainer = document.getElementById('task-container');

        this.init();
    }

    init() {
        this.addBtn.addEventListener('click', () => this.handleCreation());
        this.input.addEventListener('keypress', (e) => e.key === 'Enter' && this.handleCreation());
        
  
        const savedTheme = localStorage.getItem('zenith_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);

        this.render();
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('zenith_theme', next);
        this.updateThemeIcon(next);
    }

    updateThemeIcon(theme) {
        const btn = document.getElementById('theme-toggle');
        if (btn) btn.innerHTML = theme === 'dark' ? '🌙' : '☀️';
    }

    switchTab(view) {
        this.currentView = view;
        const nBtn = document.getElementById('btn-notes');
        const tBtn = document.getElementById('btn-tasks');

        if (view === 'notes') {
            nBtn.className = "px-6 py-2 rounded-lg font-bold bg-white shadow-sm text-indigo-600 transition-all";
            tBtn.className = "px-6 py-2 rounded-lg font-bold text-slate-500 hover:text-slate-400 transition-all";
            this.noteView.classList.remove('hidden');
            this.taskView.classList.add('hidden');
        } else {
            tBtn.className = "px-6 py-2 rounded-lg font-bold bg-white shadow-sm text-indigo-600 transition-all";
            nBtn.className = "px-6 py-2 rounded-lg font-bold text-slate-500 hover:text-slate-400 transition-all";
            this.taskView.classList.remove('hidden');
            this.noteView.classList.add('hidden');
        }
    }

    handleCreation() {
        const val = this.input.value.trim();
        if (!val) return;

        if (this.currentView === 'notes') {
            this.notes.unshift(new Note(val));
        } else {
            this.tasks.unshift(new Task(val));
        }

        this.input.value = '';
        this.sync();
    }

    deleteItem(id, type) {
        if (type === 'note') {
            this.notes = this.notes.filter(n => n.id !== id);
        } else {
            this.tasks = this.tasks.filter(t => t.id !== id);
        }
        this.sync();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) task.isDone = !task.isDone;
        this.sync();
    }

    editContent(id, type, newText) {
        const item = type === 'note' 
            ? this.notes.find(i => i.id === id) 
            : this.tasks.find(i => i.id === id);
        
        if (item) {
            type === 'note' ? (item.content = newText) : (item.text = newText);
            localStorage.setItem(`zenith_${type}s`, JSON.stringify(type === 'note' ? this.notes : this.tasks));
        }
    }

    clearCompleted() {
        this.tasks = this.tasks.filter(t => !t.isDone);
        this.sync();
    }

    sync() {
        localStorage.setItem('zenith_notes', JSON.stringify(this.notes));
        localStorage.setItem('zenith_tasks', JSON.stringify(this.tasks));
        this.render();
    }

    render() {
  
        document.getElementById('count-notes').innerText = this.notes.length;
        document.getElementById('count-tasks').innerText = this.tasks.filter(t => !t.isDone).length;

        this.noteView.innerHTML = '';
        this.notes.forEach(note => {
            const div = document.createElement('div');
            div.className = `note-card animate-in p-8 rounded-3xl shadow-lg flex flex-col relative group transition-all duration-300`;
            
            
            div.style.backgroundColor = `var(--note-${note.colorKey})`;
            div.style.color = `var(--note-text)`;
            div.style.transform = `rotate(${note.rotation}deg)`;
            
            div.innerHTML = `
                <button onclick="app.deleteItem('${note.id}', 'note')" class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-current/40 hover:text-rose-600 font-bold">✕</button>
                <div contenteditable="true" onblur="app.editContent('${note.id}', 'note', this.innerText)" class="flex-1 font-bold text-xl leading-snug outline-none">${note.content}</div>
                <div class="mt-6 pt-4 border-t border-black/5 text-[10px] font-black uppercase tracking-widest opacity-40">${note.date}</div>
            `;
            this.noteView.appendChild(div);
        });

        this.taskContainer.innerHTML = '';
        this.tasks.forEach(task => {
            const div = document.createElement('div');
            div.className = `task-card animate-in p-5 rounded-2xl flex items-center gap-5 group transition-all`;
            div.innerHTML = `
                <input type="checkbox" ${task.isDone ? 'checked' : ''} onchange="app.toggleTask('${task.id}')" class="w-6 h-6 rounded-full border-2 accent-indigo-600 cursor-pointer">
                <div contenteditable="true" onblur="app.editContent('${task.id}', 'task', this.innerText)" class="flex-1 font-bold outline-none ${task.isDone ? 'line-through opacity-50' : ''}">${task.text}</div>
                <button onclick="app.deleteItem('${task.id}', 'task')" class="opacity-0 group-hover:opacity-100 transition-opacity text-rose-500 font-bold">Delete</button>
            `;
            this.taskContainer.appendChild(div);
        });
    }
}

const app = new ZenithApp();