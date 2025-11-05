// API 기본 URL - 백엔드 서버(포트 5000)로 연결
const API_URL = 'http://127.0.0.1:5000/todos';

// DOM 요소 참조
const todoText = document.getElementById('todo-text');
const prioritySelect = document.getElementById('priority');
const urgencySelect = document.getElementById('urgency');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const counter = document.getElementById('counter');
const status = document.getElementById('status');
const groupBySelect = document.getElementById('group-by');
const clearAllBtn = document.getElementById('clear-all');

// 상태 관리
let todos = [];

// 할 일 목록 가져오기
async function fetchTodos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('할 일을 불러오는데 실패했습니다.');
        todos = await response.json();
        renderTodos();
        updateCounter();
    } catch (error) {
        showStatus('할 일을 불러오는데 실패했습니다: ' + error.message, 'error');
    }
}

// 할 일 추가
async function addTodo() {
    const title = todoText.value.trim();
    if (!title) {
        showStatus('할 일을 입력해주세요.', 'error');
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                priority: prioritySelect.value,
                urgency: urgencySelect.value,
                completed: false,
            }),
        });

        if (!response.ok) throw new Error('할 일을 추가하는데 실패했습니다.');

        await fetchTodos();
        todoText.value = '';
        showStatus('할 일이 추가되었습니다.', 'success');
    } catch (error) {
        showStatus('할 일을 추가하는데 실패했습니다: ' + error.message, 'error');
    }
}

// 할 일 수정 (완료 상태 토글)
async function toggleTodo(id, completed) {
    try {
        const todo = todos.find((t) => t._id === id);
        if (!todo) return;

        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...todo,
                completed: !completed,
            }),
        });

        if (!response.ok) throw new Error('할 일을 수정하는데 실패했습니다.');

        await fetchTodos();
    } catch (error) {
        showStatus('할 일을 수정하는데 실패했습니다: ' + error.message, 'error');
    }
}

// 할 일 삭제
async function deleteTodo(id) {
    if (!confirm('이 할 일을 삭제하시겠습니까?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) throw new Error('할 일을 삭제하는데 실패했습니다.');

        await fetchTodos();
        showStatus('할 일이 삭제되었습니다.', 'success');
    } catch (error) {
        showStatus('할 일을 삭제하는데 실패했습니다: ' + error.message, 'error');
    }
}

// 전체 삭제
async function clearAllTodos() {
    if (!confirm('모든 할 일을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return;

    try {
        const response = await fetch(`${API_URL}/all`, {
            method: 'DELETE',
        });

        if (!response.ok) throw new Error('전체 삭제에 실패했습니다.');

        await fetchTodos();
        showStatus('모든 할 일이 삭제되었습니다.', 'success');
    } catch (error) {
        showStatus('전체 삭제에 실패했습니다: ' + error.message, 'error');
    }
}

// 할 일 목록 렌더링
function renderTodos() {
    const groupBy = groupBySelect.value;
    todoList.innerHTML = '';

    if (todos.length === 0) {
        todoList.innerHTML = '<li class="empty-state"><div class="empty-state__message">할 일이 없습니다.</div></li>';
        return;
    }

    if (groupBy === 'none') {
        const items = todos.map((todo) => createTodoItem(todo));
        items.forEach((item) => todoList.appendChild(item));
    } else if (groupBy === 'priority') {
        const groups = {
            high: todos.filter((t) => t.priority === 'high'),
            normal: todos.filter((t) => t.priority === 'normal'),
            low: todos.filter((t) => t.priority === 'low'),
        };

        Object.entries(groups).forEach(([priority, items]) => {
            if (items.length === 0) return;
            const group = createGroup(priorityLabels[priority], items);
            todoList.appendChild(group);
        });
    } else if (groupBy === 'urgency') {
        const groups = {
            urgent: todos.filter((t) => t.urgency === 'urgent'),
            normal: todos.filter((t) => t.urgency === 'normal'),
            low: todos.filter((t) => t.urgency === 'low'),
        };

        Object.entries(groups).forEach(([urgency, items]) => {
            if (items.length === 0) return;
            const group = createGroup(urgencyLabels[urgency], items);
            todoList.appendChild(group);
        });
    } else if (groupBy === 'both') {
        const priorityGroups = ['high', 'normal', 'low'];
        priorityGroups.forEach((priority) => {
            const urgencyGroups = ['urgent', 'normal', 'low'];
            urgencyGroups.forEach((urgency) => {
                const items = todos.filter((t) => t.priority === priority && t.urgency === urgency);
                if (items.length === 0) return;
                const group = createGroup(`${priorityLabels[priority]} × ${urgencyLabels[urgency]}`, items);
                todoList.appendChild(group);
            });
        });
    }
}

// 그룹 생성
function createGroup(title, items) {
    const groupDiv = document.createElement('div');
    groupDiv.className = 'todo-group';

    const titleEl = document.createElement('h2');
    titleEl.className = 'todo-group__title';
    titleEl.textContent = title;

    const listEl = document.createElement('ul');
    listEl.className = 'todo-list';

    items.forEach((todo) => {
        listEl.appendChild(createTodoItem(todo));
    });

    groupDiv.appendChild(titleEl);
    groupDiv.appendChild(listEl);

    return groupDiv;
}

// 할 일 아이템 생성
function createTodoItem(todo) {
    const li = document.createElement('li');
    li.className = `todo-item todo-item--priority-${todo.priority} todo-item--urgency-${todo.urgency}`;
    if (todo.completed) li.classList.add('completed');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-item__checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo._id, todo.completed));

    const title = document.createElement('span');
    title.className = 'todo-item__title';
    title.textContent = todo.title;

    const meta = document.createElement('div');
    meta.className = 'todo-item__meta';

    const priorityBadge = document.createElement('span');
    priorityBadge.className = `todo-item__badge todo-item__badge--priority-${todo.priority}`;
    priorityBadge.textContent = priorityLabels[todo.priority] || todo.priority;

    const urgencyBadge = document.createElement('span');
    urgencyBadge.className = `todo-item__badge todo-item__badge--urgency-${todo.urgency}`;
    urgencyBadge.textContent = urgencyLabels[todo.urgency] || todo.urgency;

    meta.appendChild(priorityBadge);
    meta.appendChild(urgencyBadge);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-item__delete';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => deleteTodo(todo._id));

    li.appendChild(checkbox);
    li.appendChild(title);
    li.appendChild(meta);
    li.appendChild(deleteBtn);

    return li;
}

// 카운터 업데이트
function updateCounter() {
    counter.textContent = `${todos.length}개`;
}

// 상태 메시지 표시
function showStatus(message, type = 'info') {
    status.textContent = message;
    status.className = `status status--${type}`;
    setTimeout(() => {
        status.textContent = '';
        status.className = 'status';
    }, 3000);
}

// 라벨 매핑
const priorityLabels = {
    high: '높음',
    normal: '보통',
    low: '낮음',
};

const urgencyLabels = {
    urgent: '높음',
    normal: '보통',
    low: '낮음',
};

// 이벤트 리스너
addBtn.addEventListener('click', addTodo);
todoText.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});
groupBySelect.addEventListener('change', renderTodos);
clearAllBtn.addEventListener('click', clearAllTodos);

// 초기 로드
fetchTodos();

