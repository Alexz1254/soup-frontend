// ------------------------------------------------------------
// 1. Вспомогательные функции
// ------------------------------------------------------------

// Возвращает true, если значение «присутствует» по правилам брифа.
// null, undefined, "" и [] считаются отсутствующими.
function present(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  if (Array.isArray(value) && value.length === 0) return false;
  return true;
}

// Возвращает строку для безопасного вывода как текста.
function text(value) {
  return present(value) ? String(value) : '';
}

// Проверяет URL: разрешает только http, https, mailto.
function safeUrl(url) {
  if (!present(url)) return null;
  try {
    const u = new URL(url, window.location.href);
    if (['http:', 'https:', 'mailto:'].includes(u.protocol)) return u.href;
  } catch (e) {
    // некорректный URL
  }
  return null;
}

// Создаёт <a>, если URL безопасен. Иначе возвращает null.
function linkEl(label, url, className) {
  const href = safeUrl(url);
  if (!href) return null;
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text(label) || href;
  if (className) a.className = className;
  a.rel = 'noopener noreferrer';
  a.target = '_blank';
  return a;
}

// Создаёт бейдж статуса.
function statusBadge(status) {
  const known = ['released', 'beta', 'in_development', 'archived'];
  const value = text(status);
  const cls = known.includes(value) ? 'status--' + value : 'status--unknown';
  const span = document.createElement('span');
  span.className = 'status ' + cls;
  span.textContent = value || 'unknown';
  return span;
}

// ------------------------------------------------------------
// 2. Рендер карточки проекта
// ------------------------------------------------------------

function projectCard(project) {
  const article = document.createElement('article');
  article.className = 'project-card';
  article.dataset.id = text(project.id);

  const header = document.createElement('div');
  header.className = 'card-header';

  const h2 = document.createElement('h2');
  const a = document.createElement('a');
  a.href = '#/projects/' + encodeURIComponent(text(project.id));
  a.textContent = text(project.name);
  h2.appendChild(a);
  header.appendChild(h2);

  header.appendChild(statusBadge(project.status));

  if (present(project.status_note)) {
    const note = document.createElement('span');
    note.className = 'status-note';
    note.textContent = text(project.status_note);
    header.appendChild(note);
  }

  article.appendChild(header);

  if (present(project.tagline)) {
    const p = document.createElement('p');
    p.className = 'tagline';
    p.textContent = text(project.tagline);
    article.appendChild(p);
  }

  if (present(project.summary)) {
    const p = document.createElement('p');
    p.className = 'summary';
    p.textContent = text(project.summary);
    article.appendChild(p);
  }

  if (present(project.audience)) {
    const p = document.createElement('p');
    p.className = 'audience';
    const strong = document.createElement('strong');
    strong.textContent = 'Who it is for: ';
    p.appendChild(strong);
    p.appendChild(document.createTextNode(text(project.audience)));
    article.appendChild(p);
  }

  if (present(project.image)) {
    const img = document.createElement('img');
    img.className = 'project-image';
    img.alt = text(project.name);
    img.loading = 'lazy';
    img.src = text(project.image);
    img.onerror = () => { img.remove(); };
    article.appendChild(img);
  }

  if (Array.isArray(project.highlights) && project.highlights.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'highlights';
    for (const h of project.highlights) {
      if (!present(h) || !present(h.value)) continue;
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = text(h.value);
      li.appendChild(strong);
      if (present(h.label)) {
        li.appendChild(document.createTextNode(' ' + text(h.label)));
      }
      ul.appendChild(li);
    }
    if (ul.children.length > 0) article.appendChild(ul);
  }

  if (Array.isArray(project.features) && project.features.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'features';
    for (const f of project.features) {
      if (!present(f)) continue;
      const li = document.createElement('li');
      if (present(f.title)) {
        const strong = document.createElement('strong');
        strong.textContent = text(f.title);
        li.appendChild(strong);
        li.appendChild(document.createTextNode(': '));
      }
      li.appendChild(document.createTextNode(text(f.text)));
      ul.appendChild(li);
    }
    if (ul.children.length > 0) article.appendChild(ul);
  }

  if (Array.isArray(project.tags) && project.tags.length > 0) {
    const tags = document.createElement('div');
    tags.className = 'tags';
    for (const tag of project.tags) {
      if (!present(tag)) continue;
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = text(tag);
      tags.appendChild(span);
    }
    if (tags.children.length > 0) article.appendChild(tags);
  }

  if (present(project.install)) {
    const pre = document.createElement('pre');
    pre.className = 'install';
    pre.textContent = text(project.install);
    article.appendChild(pre);
  }

  if (Array.isArray(project.links) && project.links.length > 0) {
    const links = document.createElement('div');
    links.className = 'links';
    for (const link of project.links) {
      if (!present(link)) continue;
      const a = linkEl(link.label, link.url, 'project-link');
      if (a) links.appendChild(a);
    }
    if (links.children.length > 0) article.appendChild(links);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  if (present(project.category)) {
    const span = document.createElement('span');
    span.textContent = 'Category: ' + text(project.category);
    meta.appendChild(span);
  }
  if (present(project.license)) {
    const span = document.createElement('span');
    span.textContent = 'License: ' + text(project.license);
    meta.appendChild(span);
  }
  if (present(project.updated)) {
    const span = document.createElement('span');
    span.textContent = 'Updated: ' + text(project.updated);
    meta.appendChild(span);
  }
  if (meta.children.length > 0) article.appendChild(meta);

  return article;
}

function projectPage(project, allProjects) {
  const container = document.createElement('div');
  container.className = 'project-page';

  const back = document.createElement('a');
  back.href = '#/';
  back.className = 'back-link';
  back.textContent = '← All projects';
  container.appendChild(back);

  const header = document.createElement('div');
  header.className = 'card-header';

  const h1 = document.createElement('h1');
  h1.textContent = text(project.name);
  header.appendChild(h1);
  header.appendChild(statusBadge(project.status));

  if (present(project.status_note)) {
    const note = document.createElement('span');
    note.className = 'status-note';
    note.textContent = text(project.status_note);
    header.appendChild(note);
  }
  container.appendChild(header);

  if (present(project.tagline)) {
    const p = document.createElement('p');
    p.className = 'tagline';
    p.textContent = text(project.tagline);
    container.appendChild(p);
  }

  if (present(project.summary)) {
    const p = document.createElement('p');
    p.className = 'summary';
    p.textContent = text(project.summary);
    container.appendChild(p);
  }

  if (present(project.description)) {
    const div = document.createElement('div');
    div.className = 'description';
    const paragraphs = String(project.description).split(/\n\n+/);
    for (const para of paragraphs) {
      if (!para.trim()) continue;
      const p = document.createElement('p');
      p.textContent = para;
      div.appendChild(p);
    }
    container.appendChild(div);
  }

  if (present(project.audience)) {
    const p = document.createElement('p');
    p.className = 'audience';
    const strong = document.createElement('strong');
    strong.textContent = 'Who it is for: ';
    p.appendChild(strong);
    p.appendChild(document.createTextNode(text(project.audience)));
    container.appendChild(p);
  }

  if (present(project.image)) {
    const img = document.createElement('img');
    img.className = 'project-image';
    img.alt = text(project.name);
    img.src = text(project.image);
    img.onerror = () => { img.remove(); };
    container.appendChild(img);
  }

  if (Array.isArray(project.highlights) && project.highlights.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'highlights';
    for (const h of project.highlights) {
      if (!present(h) || !present(h.value)) continue;
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = text(h.value);
      li.appendChild(strong);
      if (present(h.label)) li.appendChild(document.createTextNode(' ' + text(h.label)));
      ul.appendChild(li);
    }
    if (ul.children.length > 0) container.appendChild(ul);
  }

  if (Array.isArray(project.features) && project.features.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'features';
    for (const f of project.features) {
      if (!present(f)) continue;
      const li = document.createElement('li');
      if (present(f.title)) {
        const strong = document.createElement('strong');
        strong.textContent = text(f.title);
        li.appendChild(strong);
        li.appendChild(document.createTextNode(': '));
      }
      li.appendChild(document.createTextNode(text(f.text)));
      ul.appendChild(li);
    }
    if (ul.children.length > 0) container.appendChild(ul);
  }

  if (Array.isArray(project.tags) && project.tags.length > 0) {
    const tags = document.createElement('div');
    tags.className = 'tags';
    for (const tag of project.tags) {
      if (!present(tag)) continue;
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = text(tag);
      tags.appendChild(span);
    }
    if (tags.children.length > 0) container.appendChild(tags);
  }

    if (present(project.install)) {
    const installWrap = document.createElement('div');
    installWrap.className = 'install-wrap';

    const pre = document.createElement('pre');
    pre.className = 'install';
    pre.textContent = text(project.install);
    installWrap.appendChild(pre);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', 'Copy install command');
    copyBtn.addEventListener('click', () => {
      const cmd = text(project.install);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(() => {
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
        }).catch(() => {
          copyBtn.textContent = 'Failed';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
        });
      }
    });

    installWrap.appendChild(copyBtn);
    container.appendChild(installWrap);
  }

  if (Array.isArray(project.links) && project.links.length > 0) {
    const links = document.createElement('div');
    links.className = 'links';
    for (const link of project.links) {
      if (!present(link)) continue;
      const a = linkEl(link.label, link.url, 'project-link');
      if (a) links.appendChild(a);
    }
    if (links.children.length > 0) container.appendChild(links);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  if (present(project.category)) {
    const span = document.createElement('span');
    span.textContent = 'Category: ' + text(project.category);
    meta.appendChild(span);
  }
  if (present(project.license)) {
    const span = document.createElement('span');
    span.textContent = 'License: ' + text(project.license);
    meta.appendChild(span);
  }
  if (present(project.updated)) {
    const span = document.createElement('span');
    span.textContent = 'Updated: ' + text(project.updated);
    meta.appendChild(span);
  }
  if (meta.children.length > 0) container.appendChild(meta);

  // Parent (если существует в наборе)
  if (present(project.parent)) {
    const parent = allProjects.find(p => p.id === project.parent);
    const p = document.createElement('p');
    p.className = 'parent-link';
    if (parent) {
      const a = document.createElement('a');
      a.href = '#/projects/' + encodeURIComponent(parent.id);
      a.textContent = text(parent.name);
      p.appendChild(document.createTextNode('Part of: '));
      p.appendChild(a);
    } else {
      p.textContent = 'Part of: ' + text(project.parent) + ' (not found)';
    }
    container.appendChild(p);
  }

  // Children (проекты, у которых parent === id текущего)
  const children = allProjects.filter(p => p.id !== project.id && p.parent === project.id);
  if (children.length > 0) {
    const div = document.createElement('div');
    div.className = 'children';
    const strong = document.createElement('strong');
    strong.textContent = 'Includes: ';
    div.appendChild(strong);
    children.forEach((child, i) => {
      if (i > 0) div.appendChild(document.createTextNode(', '));
      const a = document.createElement('a');
      a.href = '#/projects/' + encodeURIComponent(child.id);
      a.textContent = text(child.name);
      div.appendChild(a);
    });
    container.appendChild(div);
  }

  return container;
}
// ------------------------------------------------------------
// 3. Загрузка данных и рендер главной страницы
// ------------------------------------------------------------
async function loadSite() {
  const res = await fetch('./site.json');
  if (!res.ok) {
    throw new Error('site.json not loaded: HTTP ' + res.status);
  }
  return res.json();
}

function render(data) {
  const app = document.getElementById('app');
  app.textContent = '';

  const company = data.company || {};
  const projects = Array.isArray(data.projects) ? data.projects : [];

  const header = document.createElement('header');
  const h1 = document.createElement('h1');
  h1.textContent = text(company.name);
  header.appendChild(h1);
  if (present(company.tagline)) {
    const p = document.createElement('p');
    p.className = 'company-tagline';
    p.textContent = text(company.tagline);
    header.appendChild(p);
  }
    if (present(company.about)) {
    const aboutDiv = document.createElement('div');
    aboutDiv.className = 'company-about';
    const paragraphs = String(company.about).split(/\n\n+/);
    for (const para of paragraphs) {
      if (!para.trim()) continue;
      const p = document.createElement('p');
      p.textContent = para;
      aboutDiv.appendChild(p);
    }
    header.appendChild(aboutDiv);
  }

  if (company.contact && present(company.contact.email)) {
    const contactP = document.createElement('p');
    contactP.className = 'company-contact';
    const a = document.createElement('a');
    a.href = 'mailto:' + company.contact.email;
    a.textContent = company.contact.email;
    contactP.appendChild(document.createTextNode('Contact: '));
    contactP.appendChild(a);
    header.appendChild(contactP);
  }

  if (Array.isArray(company.links) && company.links.length > 0) {
    const linksDiv = document.createElement('div');
    linksDiv.className = 'company-links';
    for (const link of company.links) {
      if (!present(link)) continue;
      const a = linkEl(link.label, link.url, 'company-link');
      if (a) linksDiv.appendChild(a);
    }
    if (linksDiv.children.length > 0) header.appendChild(linksDiv);
  }
  app.appendChild(header);

  const hash = window.location.hash || '';
  const match = hash.match(/^#\/projects\/([^/?#]+)/);

  if (match) {
    const id = decodeURIComponent(match[1]);
    const project = projects.find(p => p.id === id);
    if (project) {
      app.appendChild(projectPage(project, projects));
    } else {
      const p = document.createElement('p');
      p.textContent = 'Project not found: ' + id;
      const back = document.createElement('a');
      back.href = '#/';
      back.textContent = ' ← All projects';
      p.appendChild(back);
      app.appendChild(p);
    }
  } else {
    const main = document.createElement('main');
    for (const project of projects) {
      main.appendChild(projectCard(project));
    }
    app.appendChild(main);
  }
}

let currentData = null;

loadSite()
  .then(data => {
    currentData = data;
    render(data);
  })
  .catch(err => {
    console.error(err);
    document.getElementById('app').textContent = 'Error: ' + err.message;
  });

window.addEventListener('hashchange', () => {
  if (currentData) render(currentData);
});