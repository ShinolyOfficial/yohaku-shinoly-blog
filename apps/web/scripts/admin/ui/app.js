/**
 * 余白 · 本地写作后台的前端。
 * 纯原生 DOM，没有构建步骤；所有写盘动作都通过 server.mjs 的 /api/*。
 */

const TZ_OFFSET = 8 * 60 * 60 * 1000

const TYPE_LABELS = {
  posts: '文章',
  notes: '手记',
  projects: '项目',
  pages: '独立页面',
  says: '一言',
  friends: '友链',
  site: '站点',
  navigation: '导航',
}

const MARKDOWN_TYPES = new Set(['posts', 'notes', 'projects', 'pages'])
const JSON_TYPES = new Set(['says', 'friends', 'site', 'navigation'])
const LOCALE_LABELS = {
  zh: '简体中文 (默认)',
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
}

const FIELDS = {
  posts: [
    { key: 'title', label: '标题', type: 'text', required: true, wide: true },
    { key: 'slug', label: 'slug', type: 'text', placeholder: '留空取文件名' },
    { key: 'category', label: '分类', type: 'category', required: true },
    { key: 'tags', label: '标签', type: 'tags', placeholder: '逗号分隔' },
    { key: 'date', label: '日期', type: 'datetime', required: true },
    { key: 'updated', label: '更新', type: 'datetime' },
    { key: 'cover', label: '封面', type: 'image', wide: true },
    { key: 'keywords', label: '关键词', type: 'tags', wide: true },
    { key: 'summary', label: '摘要', type: 'textarea', wide: true, placeholder: '留空则从正文截取' },
    { key: 'pinned', label: '置顶', type: 'bool' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool' },
  ],
  notes: [
    { key: 'title', label: '标题', type: 'text', required: true, wide: true },
    { key: 'slug', label: 'slug', type: 'text', placeholder: '留空取文件名' },
    { key: 'date', label: '日期', type: 'datetime', required: true },
    { key: 'updated', label: '更新', type: 'datetime' },
    { key: 'topic', label: '主题', type: 'text', placeholder: '例如 生活 / 写作' },
    { key: 'mood', label: '心情', type: 'text', placeholder: '例如 平静' },
    { key: 'weather', label: '天气', type: 'text', placeholder: '例如 晴' },
    { key: 'cover', label: '封面', type: 'image' },
    { key: 'summary', label: '摘要', type: 'textarea', wide: true },
    { key: 'bookmark', label: '值得回看', type: 'bool' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool' },
  ],
  projects: [
    { key: 'name', label: '名称', type: 'text', required: true, wide: true },
    { key: 'slug', label: 'slug', type: 'text', placeholder: '留空取文件名' },
    { key: 'date', label: '日期', type: 'datetime', required: true },
    { key: 'status', label: '状态', type: 'text', placeholder: '进行中 / 已完成 / 归档' },
    { key: 'url', label: '线上地址', type: 'text', wide: true },
    { key: 'repo', label: '源码地址', type: 'text', wide: true },
    { key: 'tags', label: '标签', type: 'tags', placeholder: '逗号分隔' },
    { key: 'order', label: '排序', type: 'number', placeholder: '小在前' },
    { key: 'description', label: '一句话说明', type: 'textarea', wide: true, placeholder: '留空则从正文截取' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool' },
  ],
  pages: [
    { key: 'title', label: '标题', type: 'text', required: true, wide: true },
    { key: 'slug', label: 'slug', type: 'text', placeholder: '路由 /<locale>/<slug>/' },
    { key: 'description', label: '副标题', type: 'textarea', wide: true },
    { key: 'order', label: '排序', type: 'number', placeholder: '小在前' },
    { key: 'updated', label: '更新', type: 'datetime' },
    { key: 'nav', label: '出现在页头导航', type: 'bool' },
  ],
}

const state = {
  info: null,
  type: 'posts',
  locale: 'zh',
  items: [],
  search: '',
  status: '',
  doc: null,
  json: null,
  dirty: false,
  previewTimer: null,
}

/* ---------- 小工具 ---------- */

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(options.headers ?? {}) },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error ?? `请求失败：${response.status}`)
  return data
}

function h(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue
    if (key === 'class') node.className = value
    else if (key === 'html') node.innerHTML = value
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value)
    } else if (value === true) node.setAttribute(key, '')
    else node.setAttribute(key, String(value))
  }
  for (const child of children.flat(4)) {
    if (child === null || child === undefined || child === false) continue
    node.append(child.nodeType ? child : document.createTextNode(String(child)))
  }
  return node
}

const toast = (message, kind = '') => {
  const node = h('div', { class: kind }, message)
  document.querySelector('#toast').append(node)
  setTimeout(() => node.remove(), kind === 'error' ? 6000 : 2600)
}

const toLocalInput = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() + TZ_OFFSET).toISOString().slice(0, 16)
}

const fromLocalInput = (value) =>
  value ? new Date(`${value}:00+08:00`).toISOString() : ''

const nowLocalInput = () =>
  new Date(Date.now() + TZ_OFFSET).toISOString().slice(0, 16)

const fmtDate = (value) => {
  if (!value) return '无日期'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '无日期'
  return new Date(date.getTime() + TZ_OFFSET)
    .toISOString()
    .slice(0, 10)
}

const asciiSlug = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')

const scrollCursorIntoView = (input) => {
  // textarea 没有选区定位 API，滚到光标附近即可
  const ratio = input.selectionStart / Math.max(1, input.value.length)
  input.scrollTop = Math.max(0, ratio * input.scrollHeight - input.clientHeight / 2)
}

/* ---------- 骨架 ---------- */

function renderShell() {
  const app = document.querySelector('#app')
  app.innerHTML = ''

  const meta = h(
    'div',
    { class: 'meta' },
    `${state.info.contentDir} · 端口 ${state.info.port}`,
  )

  const topbar = h(
    'div',
    { class: 'topbar' },
    h('div', { class: 'brand' }, h('strong', {}, 'Yohaku'), ' · 本地写作后台'),
    meta,
    h('div', { class: 'spacer' }),
    h(
      'a',
      { href: 'http://localhost:4173/', target: '_blank', rel: 'noreferrer' },
      '站点预览 ↗',
    ),
  )

  const types = h('div', { class: 'types', id: 'types' })
  for (const type of state.info.types) {
    types.append(
      h(
        'button',
        { 'data-type': type, onClick: () => selectType(type) },
        TYPE_LABELS[type] ?? type,
      ),
    )
  }

  const localeSelect = h(
    'select',
    {
      id: 'locale',
      onChange: async (event) => {
        state.locale = event.target.value
        state.doc = null
        await refreshSidebar()
      },
    },
    ...state.info.locales.map((locale) =>
      h('option', { value: locale }, LOCALE_LABELS[locale] ?? locale),
    ),
  )

  const search = h('input', {
    id: 'search',
    placeholder: '搜索标题 / 文件名',
    oninput: (event) => {
      state.search = event.target.value.trim()
      renderList()
    },
  })

  const status = h(
    'select',
    {
      id: 'status',
      onchange: (event) => {
        state.status = event.target.value
        renderList()
      },
    },
    h('option', { value: '' }, '全部状态'),
    h('option', { value: 'draft' }, '仅草稿'),
    h('option', { value: 'published' }, '仅已发布'),
  )

  const newButton = h(
    'button',
    { class: 'btn primary', id: 'new', onClick: newDoc },
    '新建',
  )

  const filters = h(
    'div',
    { class: 'filters', id: 'filters' },
    h('div', { class: 'row' }, localeSelect),
    h('div', { class: 'row' }, search, status),
    h('div', { class: 'row' }, newButton),
  )

  const list = h('div', { class: 'list', id: 'list' })
  const foot = h('div', { class: 'foot', id: 'foot' }, '')

  const sidebar = h(
    'div',
    { class: 'sidebar' },
    types,
    filters,
    list,
    foot,
  )

  const editor = h('div', { class: 'editor', id: 'editor' })

  app.append(
    topbar,
    h('div', { class: 'workspace' }, sidebar, editor),
    h('div', { id: 'toast' }),
  )
}

async function refreshSidebar() {
  const localeSelect = document.querySelector('#locale')
  localeSelect.value = state.locale
  const localized = !['says', 'friends'].includes(state.type)
  localeSelect.disabled = !localized
  document.querySelector('#new').disabled = JSON_TYPES.has(state.type)
  document.querySelector('#filters').style.opacity = localized ? '1' : '0.72'

  for (const button of document.querySelectorAll('#types button')) {
    button.classList.toggle('active', button.dataset.type === state.type)
  }

  document.querySelector('#foot').textContent = MARKDOWN_TYPES.has(state.type)
    ? `写入目录：content/${dirOf(state.type)}/${state.locale === 'zh' ? '' : state.locale + '/'}`
    : `写入文件：content/${fileOf(state.type, localized ? state.locale : 'zh')}`
  document.querySelector('#search').value = state.search
  document.querySelector('#status').value = state.status

  await loadList()
}

const dirOf = (type) =>
  ({ posts: 'posts', notes: 'notes', projects: 'projects', pages: 'pages' })[
    type
  ] ?? ''

const fileOf = (type, locale = 'zh') =>
  `${type}${locale === 'zh' ? '' : `.${locale}`}.json`

async function selectType(type) {
  state.type = type
  state.doc = null
  state.json = null
  document.querySelector('#editor').innerHTML = ''
  renderEmpty()
  await refreshSidebar()
  if (JSON_TYPES.has(type)) await openJson()
}

async function loadList() {
  try {
    if (MARKDOWN_TYPES.has(state.type)) {
      const data = await api(
        `/api/list?type=${state.type}&locale=${state.locale}`,
      )
      state.items = data.items
    } else {
      state.items = []
    }
  } catch (error) {
    state.items = []
    toast(error.message, 'error')
  }
  renderList()
}

function renderList() {
  const list = document.querySelector('#list')
  list.innerHTML = ''

  if (JSON_TYPES.has(state.type)) {
    const localized = !['says', 'friends'].includes(state.type)
    list.append(
      h(
        'div',
        {
          class: 'item active',
          onClick: () => openJson(),
        },
        h(
          'div',
          { class: 'title' },
          `content/${fileOf(state.type, localized ? state.locale : 'zh')}`,
        ),
        h(
          'div',
          { class: 'sub' },
          localized && state.locale !== 'zh'
            ? `${state.locale} 覆盖文件`
            : '整份配置文件',
        ),
      ),
    )
    return
  }

  const keyword = state.search.toLowerCase()
  const items = state.items.filter((item) => {
    if (state.status === 'draft' && !item.draft) return false
    if (state.status === 'published' && item.draft) return false
    if (!keyword) return true
    return (
      item.title.toLowerCase().includes(keyword) ||
      item.file.toLowerCase().includes(keyword)
    )
  })

  if (!items.length) {
    list.append(h('div', { class: 'empty' }, '没有匹配的内容'))
    return
  }

  for (const item of items) {
    const active = state.doc?.file === item.file
    list.append(
      h(
        'div',
        {
          class: `item${active ? ' active' : ''}`,
          onClick: () => openDoc(item.file),
        },
        h('div', { class: 'title' }, item.title || item.file),
        h(
          'div',
          { class: 'sub' },
          fmtDate(item.date),
          item.draft && h('span', { class: 'chip' }, '草稿'),
          state.locale !== 'zh' &&
            h(
              'span',
              { class: item.localized ? 'chip' : 'chip muted' },
              item.localized ? state.locale : '未翻译',
            ),
        ),
      ),
    )
  }
}

function renderEmpty() {
  const editor = document.querySelector('#editor')
  editor.innerHTML = ''
  editor.append(
    h(
      'div',
      { class: 'empty' },
      h('p', {}, '从左侧选择一份内容，或点「新建」。'),
      h(
        'p',
        {},
        '草稿（draft: true）默认不会进入构建；保存后在仓库根目录跑 pnpm build 才会更新静态站点。',
      ),
    ),
  )
}

/* ---------- 字段表单 ---------- */

function fieldValue(field, frontmatter) {
  const raw = frontmatter?.[field.key]
  switch (field.type) {
    case 'bool':
      return raw === true
    case 'datetime':
      return toLocalInput(raw)
    case 'tags':
      return Array.isArray(raw) ? raw.join(', ') : (raw ?? '')
    default:
      return raw === undefined || raw === null ? '' : String(raw)
  }
}

function renderField(field, frontmatter) {
  const value = fieldValue(field, frontmatter)

  if (field.type === 'bool') {
    return h(
      'div',
      { class: 'field check' },
      h('input', {
        type: 'checkbox',
        'data-field': field.key,
        checked: value === true,
        onchange: () => {
          state.dirty = true
        },
      }),
      h('label', {}, field.label),
    )
  }

  const label = h('label', {}, field.label)
  let input

  if (field.type === 'textarea') {
    input = h('textarea', {
      rows: 2,
      'data-field': field.key,
      placeholder: field.placeholder ?? '',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
  } else if (field.type === 'category') {
    input = h('input', {
      'data-field': field.key,
      list: 'category-options',
      placeholder: field.placeholder ?? '对应 categories.json',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
  } else if (field.type === 'image') {
    input = h('input', {
      'data-field': field.key,
      placeholder: '/images/...',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value

    const picker = h('input', {
      type: 'file',
      accept: 'image/*',
      onchange: async (event) => {
        const file = event.target.files?.[0]
        if (!file) return
        try {
          const path = await uploadImage(file)
          input.value = path
          state.dirty = true
          toast(`已上传：${path}`)
        } catch (error) {
          toast(error.message, 'error')
        }
      },
    })

    return h(
      'div',
      { class: `field${field.wide ? ' wide' : ''}` },
      label,
      h('div', { class: 'image-row' }, input, picker),
    )
  } else {
    input = h('input', {
      type: field.type === 'number' ? 'number' : field.type === 'datetime' ? 'datetime-local' : 'text',
      'data-field': field.key,
      placeholder: field.placeholder ?? '',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
  }

  return h(
    'div',
    { class: `field${field.wide ? ' wide' : ''}` },
    label,
    input,
  )
}

function collectDoc() {
  const fields = FIELDS[state.type]
  const frontmatter = { ...(state.doc?.frontmatter ?? {}) }

  for (const field of fields) {
    const node = document.querySelector(`[data-field="${field.key}"]`)
    if (!node) continue
    if (field.type === 'bool') {
      frontmatter[field.key] = node.checked
      continue
    }
    const raw = String(node.value ?? '').trim()
    if (!raw) {
      delete frontmatter[field.key]
      continue
    }
    if (field.type === 'tags') {
      frontmatter[field.key] = raw
        .split(/[,，]/)
        .map((item) => item.trim())
        .filter(Boolean)
    } else if (field.type === 'datetime') {
      frontmatter[field.key] = fromLocalInput(raw)
    } else if (field.type === 'number') {
      frontmatter[field.key] = Number(raw)
    } else {
      frontmatter[field.key] = raw
    }
  }

  const body = document.querySelector('#body-input')?.value ?? ''
  return { frontmatter, body }
}

/* ---------- 导入 / 保存 ---------- */

async function openDoc(file) {
  try {
    const doc = await api(
      `/api/doc?type=${state.type}&locale=${state.locale}&file=${encodeURIComponent(file)}`,
    )
    state.doc = doc
    state.dirty = false
    renderMarkdownEditor(doc)
    renderList()
  } catch (error) {
    toast(error.message, 'error')
  }
}

function newDoc() {
  if (!MARKDOWN_TYPES.has(state.type)) return
  const frontmatter = { date: fromLocalInput(nowLocalInput()), draft: true }
  if (state.type === 'posts') {
    frontmatter.category = state.info.categories?.[0]?.slug ?? ''
    frontmatter.tags = []
  }
  state.doc = { file: '', frontmatter, body: '', isNew: true }
  state.dirty = false
  renderMarkdownEditor(state.doc)
  renderList()
}

function deriveFileName(frontmatter) {
  const slug = asciiSlug(frontmatter.slug ?? '')
  if (slug) return `${slug}.md`
  const fromTitle = asciiSlug(frontmatter.title ?? frontmatter.name ?? '')
  if (fromTitle) return `${fromTitle}.md`
  return `untitled-${Date.now()}.md`
}

async function saveDoc(mode) {
  if (!state.doc) return
  const { frontmatter, body } = collectDoc()
  if (mode === 'draft') frontmatter.draft = true
  if (mode === 'publish') frontmatter.draft = false

  const required = FIELDS[state.type].find((field) => field.required)
  if (required && !frontmatter[required.key]) {
    toast(`请填写「${required.label}」`, 'error')
    return
  }

  const file = state.doc.file || deriveFileName(frontmatter)
  const wasNew = state.doc.isNew === true

  try {
    const result = await api(
      `/api/doc?type=${state.type}&locale=${state.locale}`,
      {
        method: 'PUT',
        body: JSON.stringify({ file, frontmatter, body }),
      },
    )
    state.doc = {
      ...state.doc,
      file: result.file,
      frontmatter,
      body,
      isNew: false,
      source: state.locale,
    }
    state.dirty = false
    document.querySelector('#path').textContent = result.path
    const draftBox = document.querySelector('[data-field="draft"]')
    if (draftBox) draftBox.checked = frontmatter.draft === true
    const preview = document.querySelector('#preview')
    if (preview) preview.innerHTML = result.preview || emptyPreview()
    await loadList()
    if (wasNew) renderMarkdownEditor(state.doc)
    toast(`已保存 ${result.path}`)
  } catch (error) {
    toast(error.message, 'error')
  }
}

async function deleteDoc() {
  if (!state.doc?.file) return
  if (!confirm(`确认删除 content/${dirOf(state.type)}/${state.doc.file}？`)) return
  try {
    await api(`/api/doc?type=${state.type}&locale=${state.locale}`, {
      method: 'DELETE',
      body: JSON.stringify({ file: state.doc.file }),
    })
    state.doc = null
    state.dirty = false
    renderEmpty()
    await loadList()
    toast('已删除')
  } catch (error) {
    toast(error.message, 'error')
  }
}

async function uploadImage(file) {
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.readAsDataURL(file)
  })
  const result = await api('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ name: file.name, data }),
  })
  return result.path
}

/* ---------- Markdown 编辑器 ---------- */

const emptyPreview = () => '<p class="empty">正文为空</p>'

function renderMarkdownEditor(doc) {
  const editor = document.querySelector('#editor')
  editor.innerHTML = ''

  const pathLabel = doc.file
    ? `content/${dirOf(state.type)}/${state.locale === 'zh' ? '' : state.locale + '/'}${doc.file}`
    : '新文件（保存后写入磁盘）'

  const head = h(
    'div',
    { class: 'editor-head' },
    h('div', { class: 'path', id: 'path' }, pathLabel),
    h(
      'button',
      { class: 'btn', onClick: () => saveDoc('draft') },
      '存草稿',
    ),
    h(
      'button',
      { class: 'btn primary', onClick: () => saveDoc('publish') },
      '发布',
    ),
    h('button', { class: 'btn', onClick: () => saveDoc() }, '保存'),
    doc.file
      ? h('button', { class: 'btn danger', onClick: deleteDoc }, '删除')
      : null,
  )

  const categoryList = h(
    'datalist',
    { id: 'category-options' },
    ...(state.info.categories ?? []).map((item) =>
      h('option', { value: item.slug }, item.name),
    ),
  )

  const fields = h('div', { class: 'fields' })
  for (const field of FIELDS[state.type]) {
    fields.append(renderField(field, doc.frontmatter))
  }

  const bodyInput = h('textarea', {
    id: 'body-input',
    spellcheck: 'false',
    placeholder: '正文使用 Markdown（GFM：表格、任务列表、删除线）',
    oninput: () => {
      state.dirty = true
      schedulePreview()
    },
  })
  bodyInput.value = doc.body ?? ''

  const toolbar = h(
    'div',
    { class: 'toolbar' },
    ...[
      ['H2', '## '],
      ['B', '**粗体**'],
      ['I', '*斜体*'],
      ['引用', '> '],
      ['列表', '- '],
      ['代码', '`代码`'],
      ['链接', '[文字](https://)'],
    ].map(([label, snippet]) =>
      h(
        'button',
        {
          type: 'button',
          onClick: () => insertSnippet(bodyInput, snippet),
        },
        label,
      ),
    ),
    h(
      'button',
      {
        type: 'button',
        onClick: () => pickBodyImage(bodyInput),
      },
      '图片',
    ),
  )

  const preview = h('div', { class: 'preview', id: 'preview' }, emptyPreview())

  const left = h(
    'div',
    { class: 'pane' },
    h(
      'div',
      { class: 'pane-head' },
      'Markdown',
      h('div', { class: 'spacer' }),
      toolbar,
    ),
    bodyInput,
  )

  const right = h(
    'div',
    { class: 'pane' },
    h('div', { class: 'pane-head' }, '预览'),
    preview,
  )

  editor.append(head, categoryList, fields, h('div', { class: 'split' }, left, right))
  if (state.locale !== 'zh' && doc.file && doc.source === 'zh') {
    editor.insertBefore(
      h(
        'div',
        { class: 'note' },
        `这份内容还没有 ${state.locale} 译文，当前显示的是默认语言原文；保存会写入 ${state.locale} 目录，生成译文。`,
      ),
      fields,
    )
  }
  updatePreview()
  bodyInput.focus()
}

function insertSnippet(input, snippet) {
  const start = input.selectionStart
  const end = input.selectionEnd
  const selected = input.value.slice(start, end)
  let text = snippet
  if (selected) {
    text = snippet.includes('文字')
      ? snippet.replace('文字', selected)
      : snippet.replace(/粗体|斜体|代码/, selected)
  }
  input.value = input.value.slice(0, start) + text + input.value.slice(end)
  input.selectionStart = input.selectionEnd = start + text.length
  input.focus()
  state.dirty = true
  schedulePreview()
}

function pickBodyImage(input) {
  const picker = h('input', { type: 'file', accept: 'image/*' })
  picker.style.display = 'none'
  document.body.append(picker)
  picker.addEventListener('change', async () => {
    const file = picker.files?.[0]
    picker.remove()
    if (!file) return
    try {
      const path = await uploadImage(file)
      insertSnippet(input, `![${file.name.split('.')[0]}](${path})`)
      toast(`已插入图片：${path}`)
    } catch (error) {
      toast(error.message, 'error')
    }
  })
  picker.click()
}

function schedulePreview() {
  clearTimeout(state.previewTimer)
  state.previewTimer = setTimeout(updatePreview, 500)
}

async function updatePreview() {
  const body = document.querySelector('#body-input')?.value
  const preview = document.querySelector('#preview')
  if (body === undefined || !preview) return
  if (!body.trim()) {
    preview.innerHTML = emptyPreview()
    return
  }
  try {
    const result = await api('/api/preview', {
      method: 'POST',
      body: JSON.stringify({ body }),
    })
    preview.innerHTML = result.html
  } catch (error) {
    preview.innerHTML = `<p class="empty">预览失败：${error.message}</p>`
  }
}

/* ---------- JSON 编辑器 ---------- */

async function openJson() {
  try {
    const data = await api(
      `/api/json?type=${state.type}&locale=${state.locale}`,
    )
    state.json = data
    renderJsonEditor(data)
  } catch (error) {
    toast(error.message, 'error')
  }
}

function renderJsonEditor(payload) {
  const editor = document.querySelector('#editor')
  editor.innerHTML = ''

  const head = h(
    'div',
    { class: 'editor-head' },
    h('div', { class: 'path', id: 'path' }, `content/${payload.file}`),
    h(
      'button',
      { class: 'btn', onClick: () => formatJson() },
      '格式化',
    ),
    h('button', { class: 'btn primary', onClick: () => saveJson() }, '保存'),
  )

  const input = h('textarea', {
    id: 'json-input',
    spellcheck: 'false',
    oninput: () => {
      state.dirty = true
      updateJsonPreview()
    },
  })
  input.value = `${JSON.stringify(payload.data, null, 2)}\n`

  const preview = h('div', { class: 'json-preview', id: 'json-preview' })

  const left = h(
    'div',
    { class: 'pane' },
    h('div', { class: 'pane-head' }, 'JSON'),
    input,
  )
  const right = h(
    'div',
    { class: 'pane' },
    h('div', { class: 'pane-head' }, '结构预览'),
    preview,
  )

  editor.append(head)

  if (payload.inherited) {
    editor.append(
      h(
        'div',
        { class: 'note' },
        `${state.locale} 还没有独立文件，下面是默认语言的内容；保存后会写入 ${payload.file}。`,
      ),
    )
  }

  editor.append(h('div', { class: 'json-wrap' }, left, right))
  updateJsonPreview()
}

function parseJsonInput() {
  const input = document.querySelector('#json-input')
  if (!input) return null
  try {
    const data = JSON.parse(input.value)
    input.classList.remove('invalid')
    return data
  } catch (error) {
    input.classList.add('invalid')
    const preview = document.querySelector('#json-preview')
    if (preview) {
      preview.innerHTML = `<p class="empty">JSON 解析失败：${error.message}</p>`
    }
    return null
  }
}

function updateJsonPreview() {
  const data = parseJsonInput()
  if (data === null) return
  const preview = document.querySelector('#json-preview')
  if (!preview) return
  preview.innerHTML = ''
  preview.append(renderJsonSummary(state.type, data))
}

function renderJsonSummary(type, data) {
  const wrap = h('div', {})

  if (type === 'navigation' && Array.isArray(data)) {
    wrap.append(
      h(
        'div',
        { class: 'chips' },
        ...data.map((item) => h('span', {}, `${item.title} → ${item.href}`)),
      ),
    )
    return wrap
  }

  if (type === 'says' && Array.isArray(data)) {
    for (const item of data) {
      wrap.append(
        h(
          'div',
          { class: 'card' },
          h('div', { class: 'sub' }, fmtDate(item.date)),
          h('div', {}, item.content),
        ),
      )
    }
    return wrap
  }

  if (type === 'friends' && Array.isArray(data.groups)) {
    for (const group of data.groups) {
      wrap.append(
        h(
          'div',
          { class: 'card' },
          h('div', { class: 'name' }, group.name),
          h('div', { class: 'sub' }, `${group.links?.length ?? 0} 个链接`),
          h(
            'div',
            { class: 'chips' },
            ...(group.links ?? []).map((link) =>
              h('span', {}, `${link.name} ↗`),
            ),
          ),
        ),
      )
    }
    return wrap
  }

  if (type === 'site' && data && typeof data === 'object') {
    wrap.append(
      h(
        'dl',
        {},
        ...Object.entries(data).flatMap(([key, value]) => [
          h('dt', {}, key),
          h('dd', {}, typeof value === 'string' ? value : JSON.stringify(value)),
        ]),
      ),
    )
    return wrap
  }

  wrap.append(h('pre', {}, JSON.stringify(data, null, 2)))
  return wrap
}

function formatJson() {
  const data = parseJsonInput()
  if (data === null) return
  const input = document.querySelector('#json-input')
  input.value = `${JSON.stringify(data, null, 2)}\n`
  updateJsonPreview()
  state.dirty = true
}

async function saveJson() {
  const data = parseJsonInput()
  if (data === null) {
    toast('JSON 格式不合法，未保存', 'error')
    return
  }
  try {
    const result = await api(`/api/json?type=${state.type}&locale=${state.locale}`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    })
    state.dirty = false
    document.querySelector('#path').textContent = result.path
    toast(`已保存 ${result.path}`)
  } catch (error) {
    toast(error.message, 'error')
  }
}

/* ---------- 启动 ---------- */

window.addEventListener('beforeunload', (event) => {
  if (!state.dirty) return
  event.preventDefault()
  event.returnValue = ''
})

window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    if (JSON_TYPES.has(state.type)) saveJson()
    else saveDoc()
  }
})

/** 支持 #notes/2026-12-reading-notes.md 这样的深链，方便直接打开某篇内容。 */
async function applyHash() {
  const raw = decodeURIComponent(location.hash.replace(/^#/, ''))
  if (!raw) return
  const [type, ...tail] = raw.split('/')
  if (!TYPE_LABELS[type]) return
  await selectType(type)
  if (JSON_TYPES.has(type)) return
  const file = tail.join('/')
  if (file) await openDoc(file)
}

const boot = async () => {
  try {
    state.info = await api('/api/state')
  } catch (error) {
    document.querySelector('#app').innerHTML =
      `<p class="empty">后台服务未就绪：${error.message}</p>`
    return
  }
  renderShell()
  await refreshSidebar()
  renderEmpty()
  await applyHash()
}

boot()
