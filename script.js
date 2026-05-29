const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
const postsGrid = document.getElementById('postsGrid');
const openFileInput = document.getElementById('openFileInput');
const docUpload = document.getElementById('docUpload');
const savedDocsList = document.getElementById('savedDocsList');
const docPreview = document.getElementById('docPreview');

const STORAGE_KEY = 'blog-documents-v1';
const samplePosts = [
  {
    id: 'quick-start',
    title: '快速启动：从模板到部署',
    date: '2026-05-29',
    excerpt: '简单、直观的页面结构，适合展示项目介绍、产品页面和公司官网。',
    content: '<p>这个示例文章展示了如何快速启动一个静态站点。你可以基于此模板创建博客页面、文档库或公司官网。</p> <p>结构清晰的 HTML、CSS 和 JavaScript 分离，保证代码易于维护和扩展。</p>'
  },
  {
    id: 'responsive-layout',
    title: '响应式布局的核心技巧',
    date: '2026-05-29',
    excerpt: '在桌面、平板和移动设备上都能保持良好阅读体验。',
    content: '<p>本文章介绍响应式设计关键点：栅格布局、流式宽度与移动端菜单。确保内容在各种屏幕上都能优雅展示。</p>'
  },
  {
    id: 'interactive-experience',
    title: '静态站点与文档展示实践',
    date: '2026-05-29',
    excerpt: '包含动画与表单验证，增强用户互动与页面友好性。',
    content: '<p>静态站点也可以拥有丰富的交互体验。通过本地文档上传与预览，用户可以在浏览器中直接查看 Markdown 或文本文件。</p>'
  }
];
let savedDocs = [];

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    siteNav.classList.toggle('active');
  });
}

function renderPosts() {
  if (!postsGrid) return;
  postsGrid.innerHTML = samplePosts
    .map((post) => `
      <article class="post-card">
        <h3>${post.title}</h3>
        <p class="post-meta">${post.date}</p>
        <p>${post.excerpt}</p>
        <div class="post-actions">
          <button class="btn btn-secondary" data-post-id="${post.id}">查看文章</button>
        </div>
      </article>
    `)
    .join('');
}

function showPost(postId) {
  const post = samplePosts.find((item) => item.id === postId);
  if (!post || !docPreview) return;
  docPreview.innerHTML = `
    <h3>${post.title}</h3>
    <p class="post-meta">${post.date}</p>
    ${post.content}
  `;
}

function renderSavedDocs() {
  if (!savedDocsList) return;
  if (savedDocs.length === 0) {
    savedDocsList.innerHTML = '<li>当前没有已保存文档。请上传文件以查看内容。</li>';
    return;
  }

  savedDocsList.innerHTML = savedDocs
    .map(
      (doc, index) => `
      <li>
        <strong>${doc.name}</strong>
        <div class="post-meta">${doc.type} · ${new Date(doc.uploadedAt).toLocaleString()}</div>
        <div class="post-actions">
          <button class="btn btn-secondary" data-doc-index="${index}">查看</button>
          <button class="btn btn-secondary" data-doc-delete="${index}">删除</button>
        </div>
      </li>`
    )
    .join('');
}

function sanitizeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

function parseMarkdown(markdown) {
  let html = sanitizeHtml(markdown);
  html = html.replace(/^###\s*(.*)$/gm, '<h3>$1</h3>');
  html = html.replace(/^##\s*(.*)$/gm, '<h2>$1</h2>');
  html = html.replace(/^#\s*(.*)$/gm, '<h1>$1</h1>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>');
  html = html.replace(/^>\s*(.*)$/gm, '<blockquote>$1</blockquote>');
  html = html.replace(/^-\s*(.*)$/gm, '<li>$1</li>');
  html = html.replace(/<li>(.*?)<\/li>/g, '<ul><li>$1</li></ul>');
  html = html.replace(/\n\n+/g, '</p><p>');
  html = `<p>${html}</p>`;
  html = html.replace(/<p><\/p>/g, '');
  return html;
}

function showDocument(doc) {
  if (!docPreview || !doc) return;
  const isMarkdown = doc.name.toLowerCase().endsWith('.md') || doc.name.toLowerCase().endsWith('.markdown');
  const isText = doc.name.toLowerCase().endsWith('.txt');
  const isJson = doc.name.toLowerCase().endsWith('.json');
  const isHtml = doc.name.toLowerCase().endsWith('.html');

  if (isMarkdown) {
    docPreview.innerHTML = `<h3>${doc.name}</h3>${parseMarkdown(doc.content)}`;
  } else if (isJson || isHtml || isText) {
    const safeContent = sanitizeHtml(doc.content);
    docPreview.innerHTML = `<h3>${doc.name}</h3><pre>${safeContent}</pre>`;
  } else {
    docPreview.innerHTML = `<h3>${doc.name}</h3><pre>${sanitizeHtml(doc.content)}</pre>`;
  }
}

function saveDocuments() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDocs));
}

function loadDocuments() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    savedDocs = raw ? JSON.parse(raw) : [];
  } catch (error) {
    savedDocs = [];
  }
}

function addDocument(file, content) {
  const newDoc = {
    id: `${file.name}-${Date.now()}`,
    name: file.name,
    type: file.type || 'text/plain',
    content,
    uploadedAt: Date.now()
  };
  savedDocs.unshift(newDoc);
  saveDocuments();
  renderSavedDocs();
  showDocument(newDoc);
}

if (openFileInput && docUpload) {
  openFileInput.addEventListener('click', () => docUpload.click());
  docUpload.addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => addDocument(file, reader.result);
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  });
}

if (savedDocsList) {
  savedDocsList.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const docIndex = button.dataset.docIndex;
    const deleteIndex = button.dataset.docDelete;

    if (docIndex !== undefined) {
      const doc = savedDocs[Number(docIndex)];
      showDocument(doc);
    }

    if (deleteIndex !== undefined) {
      savedDocs.splice(Number(deleteIndex), 1);
      saveDocuments();
      renderSavedDocs();
      if (savedDocs.length === 0) {
        docPreview.innerHTML = '<h3>文档预览</h3><p class="muted-note">当前无已保存文档。</p>';
      }
    }
  });
}

if (postsGrid) {
  postsGrid.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const postId = button.dataset.postId;
    if (postId) showPost(postId);
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = contactForm.querySelector('#name');
    const email = contactForm.querySelector('#email');
    const message = contactForm.querySelector('#message');

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      formMessage.textContent = '请完整填写所有字段。';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      formMessage.textContent = '请输入有效的邮箱地址。';
      email.focus();
      return;
    }

    formMessage.textContent = '提交成功！我们会尽快与您联系。';
    contactForm.reset();
  });
}

loadDocuments();
renderPosts();
renderSavedDocs();
