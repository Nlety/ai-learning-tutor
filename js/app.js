const DOM = {};
let lessonHistory = '';

function initDOM() { DOM.questionInput = document.getElementById('question-input'); DOM.btnAsk = document.getElementById('btn-ask'); DOM.lessonContent = document.getElementById('lesson-content'); DOM.followupArea = document.getElementById('followup-area'); DOM.followupInput = document.getElementById('followup-input'); DOM.btnFollowup = document.getElementById('btn-followup'); DOM.settingsModal = document.getElementById('settings-modal'); DOM.toast = document.getElementById('toast'); }

function initEvents() {
    DOM.btnAsk.addEventListener('click', ask);
    DOM.questionInput.addEventListener('keydown', e => { if (e.key === 'Enter') ask(); });
    DOM.btnFollowup.addEventListener('click', followup);
    DOM.followupInput.addEventListener('keydown', e => { if (e.key === 'Enter') followup(); });
    document.querySelectorAll('.example-btn').forEach(btn => btn.addEventListener('click', () => { DOM.questionInput.value = btn.dataset.q; ask(); }));
    document.getElementById('btn-settings').addEventListener('click', () => { DOM.settingsModal.classList.add('show'); loadSettings(); });
    document.getElementById('btn-close-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-cancel-settings').addEventListener('click', () => DOM.settingsModal.classList.remove('show'));
    document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
}

async function ask() {
    const question = DOM.questionInput.value.trim();
    if (!question) { showToast('warning', '请输入问题', ''); return; }

    DOM.lessonContent.innerHTML = '<p class="text-emerald-200 animate-pulse">📝 正在准备讲解...</p>';
    DOM.followupArea.classList.add('hidden');
    lessonHistory = '';

    await AIService.teach(question, '',
        (t) => { lessonHistory += t; DOM.lessonContent.innerHTML = formatLesson(lessonHistory); },
        () => { DOM.followupArea.classList.remove('hidden'); showToast('success', '讲解完成', '有问题可以继续追问'); },
        (e) => { DOM.lessonContent.innerHTML = `<p class="text-red-300">讲解失败: ${e.message}</p>`; }
    );
}

async function followup() {
    const question = DOM.followupInput.value.trim();
    if (!question) return;

    DOM.lessonContent.innerHTML += '<br><br><p class="text-emerald-200 animate-pulse">📝 继续回答...</p>';
    DOM.followupInput.value = '';

    await AIService.teach(question, lessonHistory,
        (t) => { lessonHistory += t; DOM.lessonContent.innerHTML = formatLesson(lessonHistory); },
        () => { showToast('success', '回答完成', ''); },
        (e) => { DOM.lessonContent.innerHTML += `<p class="text-red-300">回答失败: ${e.message}</p>`; }
    );
}

function formatLesson(text) {
    return text
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.+?)`/g, '<code>$1</code>')
        .replace(/^\d+\. (.+)/gm, '<li>$1</li>')
        .replace(/^- (.+)/gm, '<li>$1</li>')
        .replace(/\n/g, '<br>');
}

function loadSettings() { const c = AIService.getModelConfig() || {}; document.getElementById('api-url').value = c.apiUrl || ''; document.getElementById('api-key').value = c.apiKey || ''; document.getElementById('model-name').value = c.modelName || ''; }
function saveSettings() { const c = { apiUrl: document.getElementById('api-url').value.trim(), apiKey: document.getElementById('api-key').value.trim(), modelName: document.getElementById('model-name').value.trim() || 'GLM-4-Flash' }; if (!c.apiUrl || !c.apiKey) { showToast('warning', '请填写完整', ''); return; } AIService.saveModelConfig(c); DOM.settingsModal.classList.remove('show'); showToast('success', '配置已保存', ''); }
function showToast(type, title, message) { const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }; const colors = { success: 'bg-green-500', error: 'bg-red-500', warning: 'bg-yellow-500', info: 'bg-emerald-500' }; document.getElementById('toast-icon').className = `w-8 h-8 rounded-full flex items-center justify-center ${colors[type]}`; document.getElementById('toast-icon').textContent = icons[type]; document.getElementById('toast-title').textContent = title; document.getElementById('toast-message').textContent = message; DOM.toast.classList.remove('hidden'); setTimeout(() => DOM.toast.classList.add('hidden'), 3000); }

async function init() { initDOM(); initEvents(); await AIService.initConfig(); }
document.addEventListener('DOMContentLoaded', init);
