// Markdown Editor Content Script
let popup = null;
let currentInput = null;

// Добавляем кнопку к текстовым полям
function addMarkdownButton(input) {
  if (input.dataset.markdownButtonAdded) return;
  
  const button = document.createElement('button');
  button.innerHTML = '📝';
  button.className = 'markdown-editor-btn';
  button.title = 'Открыть Markdown редактор';
  
  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openMarkdownEditor(input);
  });
  
  // Позиционируем кнопку рядом с полем ввода
  const wrapper = document.createElement('div');
  wrapper.style.position = 'relative';
  wrapper.style.display = 'inline-block';
  
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);
  wrapper.appendChild(button);
  
  input.dataset.markdownButtonAdded = 'true';
}

// Открываем markdown редактор
function openMarkdownEditor(input) {
  if (popup) {
    popup.remove();
  }
  
  currentInput = input;
  
  // Создаем popup
  popup = document.createElement('div');
  popup.className = 'markdown-editor-popup';
  popup.innerHTML = `
    <div class="markdown-editor-header">
      <span>Markdown Editor</span>
      <button class="close-btn">×</button>
    </div>
    <div class="markdown-editor-content">
      <div class="editor-section">
        <label>Markdown:</label>
        <textarea id="markdown-input" placeholder="Введите markdown...">${input.value || ''}</textarea>
      </div>
      <div class="preview-section">
        <label>HTML Preview:</label>
        <div id="html-preview"></div>
      </div>
    </div>
    <div class="markdown-editor-footer">
      <button id="apply-btn">Применить</button>
      <button id="cancel-btn">Отмена</button>
    </div>
  `;
  
  document.body.appendChild(popup);
  
  // Обработчики событий
  const closeBtn = popup.querySelector('.close-btn');
  const cancelBtn = popup.querySelector('#cancel-btn');
  const applyBtn = popup.querySelector('#apply-btn');
  const markdownInput = popup.querySelector('#markdown-input');
  const htmlPreview = popup.querySelector('#html-preview');
  
  closeBtn.addEventListener('click', closeEditor);
  cancelBtn.addEventListener('click', closeEditor);
  applyBtn.addEventListener('click', applyMarkdown);
  
  // Live preview
  markdownInput.addEventListener('input', () => {
    updatePreview(markdownInput.value, htmlPreview);
  });
  
  // Инициализируем preview
  updatePreview(markdownInput.value, htmlPreview);
  
  // Фокус на textarea
  markdownInput.focus();
}

// Закрываем редактор
function closeEditor() {
  if (popup) {
    popup.remove();
    popup = null;
    currentInput = null;
  }
}

// Применяем markdown к полю ввода
function applyMarkdown() {
  if (currentInput) {
    const markdownInput = popup.querySelector('#markdown-input');
    const htmlPreview = popup.querySelector('#html-preview');
    
    // Если поле поддерживает HTML, вставляем HTML
    if (currentInput.contentEditable === 'true' || 
        currentInput.tagName === 'DIV' || 
        currentInput.dataset.supportsHtml === 'true') {
      currentInput.innerHTML = htmlPreview.innerHTML;
    } else {
      // Иначе вставляем markdown
      currentInput.value = markdownInput.value;
    }
    
    // Триггерим событие изменения
    currentInput.dispatchEvent(new Event('input', { bubbles: true }));
    currentInput.dispatchEvent(new Event('change', { bubbles: true }));
  }
  
  closeEditor();
}

// Обновляем HTML preview
function updatePreview(markdown, previewElement) {
  try {
    // Простая markdown библиотека (можно заменить на более продвинутую)
    const html = simpleMarkdownToHtml(markdown);
    previewElement.innerHTML = html;
  } catch (error) {
    previewElement.innerHTML = `<span style="color: red;">Ошибка: ${error.message}</span>`;
  }
}

// Простая markdown библиотека
function simpleMarkdownToHtml(markdown) {
  let html = markdown
    // Заголовки
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    // Жирный текст
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Курсив
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    // Ссылки
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    // Код
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Блоки кода
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    // Списки
    .replace(/^\* (.*$)/gim, '<li>$1</li>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    // Переносы строк
    .replace(/\n/g, '<br>');
  
  // Оборачиваем списки
  html = html.replace(/(<li>.*<\/li>)/g, '<ul>$1</ul>');
  
  return html;
}

// Находим и добавляем кнопки к текстовым полям
function initializeMarkdownButtons() {
  const inputs = document.querySelectorAll('input[type="text"], textarea, [contenteditable="true"], .ql-editor, .ProseMirror');
  
  inputs.forEach(input => {
    addMarkdownButton(input);
  });
}

// Наблюдаем за новыми элементами
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) { // Element node
        const inputs = node.querySelectorAll ? node.querySelectorAll('input[type="text"], textarea, [contenteditable="true"], .ql-editor, .ProseMirror') : [];
        inputs.forEach(input => addMarkdownButton(input));
        
        if (node.matches && node.matches('input[type="text"], textarea, [contenteditable="true"], .ql-editor, .ProseMirror')) {
          addMarkdownButton(node);
        }
      }
    });
  });
});

// Закрываем popup при клике вне его
document.addEventListener('click', (e) => {
  if (popup && !popup.contains(e.target)) {
    closeEditor();
  }
});

// Инициализация
document.addEventListener('DOMContentLoaded', initializeMarkdownButtons);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeMarkdownButtons);
} else {
  initializeMarkdownButtons();
}

// Начинаем наблюдение
observer.observe(document.body, {
  childList: true,
  subtree: true
}); 