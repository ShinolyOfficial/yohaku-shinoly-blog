/**
 * 余白 · 本地写作后台的前端（界面参照 mx-space/admin）。
 * 纯原生 DOM，无构建步骤；所有写盘动作都走 server.mjs 的 /api/*。
 */

const TZ_OFFSET = 8 * 60 * 60 * 1000

const TYPE_LABELS = {
  posts: '文章',
  notes: '手记',
  projects: '项目',
  pages: '独立页面',
  says: '一言',
  friends: '友链',
  site: '站点设置',
  navigation: '导航设置',
}

const MARKDOWN_TYPES = new Set(['posts', 'notes', 'projects', 'pages'])
const JSON_TYPES = new Set(['says', 'friends', 'site', 'navigation'])
const LOCALE_LABELS = {
  zh: '简体中文',
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
}

const GROUP_ORDER = ['状态', '元信息', '摘要与封面', '链接', '时间', '路径']

/** 字段配置：title/name 渲染为编辑器顶部的大标题，其余进右侧设置面板。 */
const FIELDS = {
  posts: [
    { key: 'title', label: '标题', type: 'text', required: true, main: true },
    { key: 'slug', label: 'slug', type: 'text', group: '路径', placeholder: '留空取文件名' },
    { key: 'category', label: '分类', type: 'category', group: '元信息', required: true },
    { key: 'tags', label: '标签', type: 'tags', group: '元信息', placeholder: '逗号分隔' },
    { key: 'keywords', label: '关键词', type: 'tags', group: '元信息' },
    { key: 'summary', label: '摘要', type: 'textarea', group: '摘要与封面', placeholder: '留空从正文截取' },
    { key: 'cover', label: '封面', type: 'image', group: '摘要与封面' },
    { key: 'pinned', label: '置顶', type: 'bool', group: '状态' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool', group: '状态' },
    { key: 'date', label: '发布时间', type: 'datetime', group: '时间', required: true },
    { key: 'updated', label: '更新时间', type: 'datetime', group: '时间' },
  ],
  notes: [
    { key: 'title', label: '标题', type: 'text', required: true, main: true },
    { key: 'slug', label: 'slug', type: 'text', group: '路径', placeholder: '留空取文件名' },
    { key: 'topic', label: '主题', type: 'text', group: '元信息', placeholder: '如 生活 / 写作' },
    { key: 'mood', label: '心情', type: 'text', group: '元信息', placeholder: '如 平静' },
    { key: 'weather', label: '天气', type: 'text', group: '元信息', placeholder: '如 晴' },
    { key: 'summary', label: '摘要', type: 'textarea', group: '摘要与封面' },
    { key: 'cover', label: '封面', type: 'image', group: '摘要与封面' },
    { key: 'bookmark', label: '值得回看', type: 'bool', group: '状态' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool', group: '状态' },
    { key: 'date', label: '日期', type: 'datetime', group: '时间', required: true },
    { key: 'updated', label: '更新时间', type: 'datetime', group: '时间' },
  ],
  projects: [
    { key: 'name', label: '名称', type: 'text', required: true, main: true },
    { key: 'slug', label: 'slug', type: 'text', group: '路径', placeholder: '留空取文件名' },
    { key: 'status', label: '状态', type: 'text', group: '状态', placeholder: '进行中 / 已完成 / 归档' },
    { key: 'order', label: '排序', type: 'number', group: '状态', placeholder: '小在前' },
    { key: 'draft', label: '草稿（构建时跳过）', type: 'bool', group: '状态' },
    { key: 'tags', label: '标签', type: 'tags', group: '元信息', placeholder: '逗号分隔' },
    { key: 'description', label: '一句话说明', type: 'textarea', group: '摘要与封面', placeholder: '留空从正文截取' },
    { key: 'url', label: '线上地址', type: 'text', group: '链接' },
    { key: 'repo', label: '源码地址', type: 'text', group: '链接' },
    { key: 'date', label: '日期', type: 'datetime', group: '时间', required: true },
  ],
  pages: [
    { key: 'title', label: '标题', type: 'text', required: true, main: true },
    { key: 'slug', label: 'slug', type: 'text', group: '路径', placeholder: '路由 /<locale>/<slug>/' },
    { key: 'description', label: '副标题', type: 'textarea', group: '摘要与封面' },
    { key: 'order', label: '排序', type: 'number', group: '状态', placeholder: '小在前' },
    { key: 'nav', label: '出现在页头导航', type: 'bool', group: '状态' },
    { key: 'updated', label: '更新时间', type: 'datetime', group: '时间' },
  ],
}

const MENU = [
  { title: '概览', items: [{ view: 'dashboard', label: '仪表盘', icon: 'dashboard' }] },
  {
    title: '内容',
    items: [
      { type: 'posts', label: '文章', icon: 'file' },
      { type: 'notes', label: '手记', icon: 'note' },
      { type: 'projects', label: '项目', icon: 'project' },
      { type: 'pages', label: '独立页面', icon: 'page' },
    ],
  },
  { title: '短内容', items: [{ type: 'says', label: '一言', icon: 'say' }] },
  {
    title: '站点',
    items: [
      { type: 'friends', label: '友链', icon: 'friends' },
      { type: 'site', label: '站点设置', icon: 'site' },
      { type: 'navigation', label: '导航设置', icon: 'nav' },
    ],
  },
]

const ICONS = {
  dashboard:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  file: '<path d="M14 3v5h5"/><path d="M6 3h8l5 5v13H6z"/>',
  note: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  project: '<path d="M3 7h6l2 2h10v10H3z"/>',
  page: '<path d="M7 3h10v18H7z"/><path d="M10 8h4M10 12h4M10 16h2"/>',
  say: '<path d="M4 5h16v11H9l-5 4z"/>',
  friends:
    '<circle cx="9" cy="9" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><circle cx="17" cy="10" r="2.5"/>',
  site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 4 3 14 0 18"/>',
  nav: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
}

const state = {
  info: null,
  view: 'dashboard',
  type: 'posts',
  locale: 'zh',
  items: [],
  page: 1,
  search: '',
  status: '',
  doc: null,
  json: null,
  dirty: false,
  previewTimer: null,
  tab: 'write',
}

const PAGE_SIZE = 20

/* ---------- 基础工具 ---------- */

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

const icon = (name, size = 16) =>
  h('span', {
    class: 'icon',
    html: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] ?? ''}</svg>`,
  })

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
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Date(date.getTime() + TZ_OFFSET).toISOString().slice(0, 10)
}

const asciiSlug = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')

const dirOf = (type) =>
  ({ posts: 'posts', notes: 'notes', projects: 'projects', pages: 'pages' })[
    type
  ] ?? ''

const fileOf = (type, locale = 'zh') =>
  `${type}${locale === 'zh' ? '' : `.${locale}`}.json`

const isLocalizedType = (type) => !['says', 'friends'].includes(type)

const localeSelect = (onChange, disabled = false) => {
  const select = h(
    'select',
    {
      title: '语言',
      disabled,
      onchange: (event) => onChange(event.target.value),
    },
    ...state.info.locales.map((locale) =>
      h(
        'option',
        { value: locale, selected: locale === state.locale },
        LOCALE_LABELS[locale] ?? locale,
      ),
    ),
  )
  select.value = state.locale
  return select
}

/* ---------- 主题 ---------- */

const storedTheme = localStorage.getItem('admin-theme') ?? ''
if (storedTheme) document.documentElement.dataset.theme = storedTheme

const currentTheme = () =>
  document.documentElement.dataset.theme ||
  (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

const toggleTheme = () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = next
  localStorage.setItem('admin-theme', next)
  const button = document.querySelector('#theme-toggle')
  if (button) button.replaceChildren(icon(next === 'dark' ? 'sun' : 'moon'))
}

/* ---------- 骨架 ---------- */

function renderShell() {
  const app = document.querySelector('#app')
  app.innerHTML = ''

  const sidebar = h(
    'aside',
    { class: 'sidebar' },
    h(
      'div',
      { class: 'sidebar-header' },
      h(
        'div',
        { class: 'brand' },
        h('div', { class: 'brand-mark' }, '余'),
        h(
          'div',
          { class: 'brand-text' },
          h('div', { class: 'brand-name' }, '余白'),
          h('div', { class: 'brand-sub' }, '本地写作后台'),
        ),
      ),
      h(
        'button',
        {
          class: 'header-btn',
          id: 'theme-toggle',
          title: '切换明暗',
          onClick: toggleTheme,
        },
        icon(currentTheme() === 'dark' ? 'sun' : 'moon'),
      ),
    ),
    h('nav', { class: 'menu', id: 'menu' }),
    h(
      'div',
      { class: 'sidebar-footer' },
      h(
        'a',
        { href: 'http://localhost:4173/', target: '_blank', rel: 'noreferrer' },
        '站点预览 ↗',
      ),
      h('div', { class: 'path' }, state.info.contentDir),
    ),
  )

  const content = h(
    'main',
    { class: 'main' },
    h(
      'section',
      { class: 'content' },
      h('header', { class: 'page-header', id: 'page-header' }),
      h('div', { class: 'page-body', id: 'page-body' }),
    ),
  )

  app.append(sidebar, content, h('div', { id: 'toast' }))
  renderMenu()
}

function renderMenu() {
  const menu = document.querySelector('#menu')
  if (!menu) return
  menu.innerHTML = ''

  for (const group of MENU) {
    menu.append(h('div', { class: 'menu-group-title' }, group.title))
    for (const item of group.items) {
      const active =
        item.view === 'dashboard'
          ? state.view === 'dashboard'
          : state.type === item.type && state.view !== 'dashboard'
      menu.append(
        h(
          'div',
          {
            class: `menu-item${active ? ' active' : ''}`,
            onClick: () =>
              item.view === 'dashboard'
                ? showDashboard()
                : selectType(item.type),
          },
          icon(item.icon),
          h('span', { class: 'label' }, item.label),
        ),
      )
    }
  }
}

function setHeader({ title, subtitle, actions = [] }) {
  const header = document.querySelector('#page-header')
  header.innerHTML = ''
  header.append(
    h('h1', { class: 'page-title' }, title),
    subtitle ? h('div', { class: 'page-subtitle' }, subtitle) : null,
    h('div', { class: 'page-actions' }, ...actions.filter(Boolean)),
  )
}

const pageBody = () => document.querySelector('#page-body')

/* ---------- 仪表盘 ---------- */

async function showDashboard() {
  state.view = 'dashboard'
  state.doc = null
  renderMenu()
  setHeader({ title: '仪表盘', subtitle: '内容概览与最近更新' })
  pageBody().innerHTML = ''
  pageBody().append(h('div', { class: 'empty' }, '加载中…'))

  try {
    const [posts, notes, projects, pages, says, friends] = await Promise.all([
      api('/api/list?type=posts&locale=zh'),
      api('/api/list?type=notes&locale=zh'),
      api('/api/list?type=projects&locale=zh'),
      api('/api/list?type=pages&locale=zh'),
      api('/api/json?type=says&locale=zh'),
      api('/api/json?type=friends&locale=zh'),
    ])

    const sayList = Array.isArray(says.data) ? says.data : []
    const groups = Array.isArray(friends.data?.groups) ? friends.data.groups : []
    const friendCount = groups.reduce(
      (sum, group) => sum + (group.links?.length ?? 0),
      0,
    )

    const stats = [
      { label: '文章', value: posts.items.length, type: 'posts' },
      { label: '手记', value: notes.items.length, type: 'notes' },
      { label: '项目', value: projects.items.length, type: 'projects' },
      { label: '独立页面', value: pages.items.length, type: 'pages' },
      { label: '一言', value: sayList.length, type: 'says' },
      { label: '友链', value: friendCount, type: 'friends' },
    ]

    const recent = [
      ...posts.items.map((item) => ({ ...item, type: 'posts' })),
      ...notes.items.map((item) => ({ ...item, type: 'notes' })),
      ...projects.items.map((item) => ({ ...item, type: 'projects' })),
    ]
      .sort((a, b) => +new Date(b.date || 0) - +new Date(a.date || 0))
      .slice(0, 8)

    pageBody().innerHTML = ''
    pageBody().classList.add('padded')
    pageBody().append(
      h('div', { class: 'stat-grid' },
        ...stats.map((stat) =>
          h(
            'div',
            {
              class: 'stat-card clickable',
              onClick: () => selectType(stat.type),
            },
            h('div', { class: 'stat-label' }, stat.label),
            h('div', { class: 'stat-value' }, String(stat.value)),
          ),
        ),
      ),
      h('h2', { class: 'section-title' }, '最近更新'),
      recent.length
        ? h(
            'div',
            {},
            ...recent.map((item) =>
              h(
                'div',
                {
                  class: 'recent-row',
                  onClick: () => openDoc(item.file, item.type),
                },
                h('span', { class: 'chip' }, TYPE_LABELS[item.type]),
                h('span', { class: 'title' }, item.title || item.file),
                item.draft ? h('span', { class: 'chip draft' }, '草稿') : null,
                h('span', { class: 'time' }, fmtDate(item.date)),
              ),
            ),
          )
        : h('div', { class: 'empty' }, '还没有内容'),
    )
  } catch (error) {
    pageBody().innerHTML = ''
    pageBody().append(h('div', { class: 'empty' }, `加载失败：${error.message}`))
  }
}

/* ---------- 列表 ---------- */

async function selectType(type) {
  state.type = type
  state.doc = null
  state.search = ''
  state.status = ''
  state.page = 1
  renderMenu()
  if (JSON_TYPES.has(type)) await showJson()
  else await showList()
}

async function showList() {
  state.view = 'list'
  renderMenu()
  setHeader({ title: TYPE_LABELS[state.type] ?? state.type })
  pageBody().classList.remove('padded')
  pageBody().innerHTML = ''
  pageBody().append(h('div', { class: 'empty' }, '加载中…'))

  try {
    const data = await api(
      `/api/list?type=${state.type}&locale=${state.locale}`,
    )
    state.items = data.items
  } catch (error) {
    pageBody().innerHTML = ''
    pageBody().append(h('div', { class: 'empty' }, `加载失败：${error.message}`))
    return
  }

  renderList()
}

function renderList() {
  const type = state.type
  const subtitle = `${state.items.length} 条 · content/${dirOf(type)}/${state.locale === 'zh' ? '' : `${state.locale}/`}`

  setHeader({
    title: TYPE_LABELS[type] ?? type,
    subtitle,
    actions: [
      localeSelect(async (locale) => {
        state.locale = locale
        await showList()
      }),
      h(
        'button',
        { class: 'btn primary', onClick: newDoc },
        icon('plus', 14),
        '新建',
      ),
    ],
  })

  const keyword = state.search.toLowerCase()
  const filtered = state.items.filter((item) => {
    if (state.status === 'draft' && !item.draft) return false
    if (state.status === 'published' && item.draft) return false
    if (!keyword) return true
    return (
      item.title.toLowerCase().includes(keyword) ||
      item.file.toLowerCase().includes(keyword)
    )
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  state.page = Math.min(state.page, totalPages)
  const current = filtered.slice(
    (state.page - 1) * PAGE_SIZE,
    state.page * PAGE_SIZE,
  )

  const body = pageBody()
  body.innerHTML = ''
  body.append(
    h(
      'div',
      { class: 'table-toolbar' },
      h(
        'div',
        { class: 'search' },
        icon('search', 14),
        h('input', {
          type: 'search',
          placeholder: '搜索标题 / 文件名',
          value: state.search,
          oninput: (event) => {
            state.search = event.target.value.trim()
            state.page = 1
            renderList()
          },
        }),
      ),
      h(
        'select',
        {
          onchange: (event) => {
            state.status = event.target.value
            state.page = 1
            renderList()
          },
        },
        h('option', { value: '' }, '全部状态'),
        h('option', { value: 'draft', selected: state.status === 'draft' }, '仅草稿'),
        h('option', { value: 'published', selected: state.status === 'published' }, '已发布'),
      ),
      h('div', { class: 'grow' }),
      h('span', { class: 'page-subtitle' }, `${filtered.length} 条结果`),
    ),
    h(
      'div',
      { class: 'table-head' },
      h('span', {}, '标题'),
      h('span', {}, '状态'),
      h('span', { class: 'col-time' }, '更新时间'),
      h('span', { class: 'col-ops' }, '操作'),
    ),
  )

  const rows = h('div', {})
  if (!current.length) {
    rows.append(h('div', { class: 'empty' }, '没有匹配的内容'))
  }

  for (const item of current) {
    rows.append(
      h(
        'div',
        { class: 'table-row', onClick: () => openDoc(item.file) },
        h(
          'div',
          { style: 'min-width:0' },
          h('div', { class: 'title' }, item.title || item.file),
          h(
            'div',
            { class: 'meta' },
            item.category ? h('span', { class: 'chip' }, item.category) : null,
            item.localized && state.locale !== 'zh'
              ? h('span', { class: 'chip locale' }, state.locale)
              : null,
            item.localized === false && state.locale !== 'zh'
              ? h('span', { class: 'chip muted' }, '未翻译')
              : null,
            h('span', { class: 'chip muted' }, item.file),
          ),
        ),
        h(
          'span',
          {},
          item.draft
            ? h('span', { class: 'chip draft' }, '草稿')
            : h('span', { class: 'chip published' }, '已发布'),
        ),
        h('span', { class: 'time col-time' }, fmtDate(item.date)),
        h(
          'div',
          { class: 'ops' },
          h(
            'button',
            {
              class: 'btn text icon',
              title: '编辑',
              onClick: (event) => {
                event.stopPropagation()
                openDoc(item.file)
              },
            },
            icon('edit', 14),
          ),
          h(
            'button',
            {
              class: 'btn text icon danger',
              title: '删除',
              onClick: (event) => {
                event.stopPropagation()
                deleteFile(item.file)
              },
            },
            icon('trash', 14),
          ),
        ),
      ),
    )
  }

  body.append(rows)

  if (filtered.length > PAGE_SIZE) {
    body.append(
      h(
        'div',
        { class: 'pagination' },
        h('span', {}, `第 ${state.page} / ${totalPages} 页`),
        h('div', { class: 'spacer' }),
        h(
          'button',
          {
            class: 'btn',
            disabled: state.page <= 1,
            onClick: () => {
              state.page -= 1
              renderList()
            },
          },
          '上一页',
        ),
        h(
          'button',
          {
            class: 'btn',
            disabled: state.page >= totalPages,
            onClick: () => {
              state.page += 1
              renderList()
            },
          },
          '下一页',
        ),
      ),
    )
  }
}

async function deleteFile(file) {
  if (!confirm(`确认删除 ${file}？文件会从磁盘移除。`)) return
  try {
    await api(`/api/doc?type=${state.type}&locale=${state.locale}`, {
      method: 'DELETE',
      body: JSON.stringify({ file }),
    })
    toast('已删除')
    await showList()
  } catch (error) {
    toast(error.message, 'error')
  }
}

/* ---------- 编辑器 ---------- */

async function openDoc(file, type) {
  if (type) state.type = type
  if (JSON_TYPES.has(state.type)) return showJson()
  try {
    const doc = await api(
      `/api/doc?type=${state.type}&locale=${state.locale}&file=${encodeURIComponent(file)}`,
    )
    beginEdit(doc)
  } catch (error) {
    toast(error.message, 'error')
  }
}

function newDoc() {
  const frontmatter = { date: fromLocalInput(nowLocalInput()), draft: true }
  if (state.type === 'posts') {
    frontmatter.category = state.info.categories?.[0]?.slug ?? ''
    frontmatter.tags = []
  }
  beginEdit({ file: '', frontmatter, body: '', source: 'zh', isNew: true })
}

function beginEdit(doc) {
  state.view = 'editor'
  state.doc = doc
  state.dirty = false
  state.tab = 'write'
  renderMenu()
  renderEditor()
}

const mainField = () =>
  FIELDS[state.type].find((field) => field.main) ?? FIELDS[state.type][0]

function renderEditor() {
  const doc = state.doc
  const fields = FIELDS[state.type]
  const main = mainField()
  const settingsFields = fields.filter((field) => field !== main)

  updateEditorHeader()

  const body = pageBody()
  body.classList.remove('padded')
  body.innerHTML = ''

  const titleInput = h('input', {
    class: 'title-input',
    type: 'text',
    placeholder: main.label,
    'data-field': main.key,
    oninput: () => {
      state.dirty = true
    },
  })
  titleInput.value = doc.frontmatter?.[main.key] ?? ''

  const textarea = h('textarea', {
    id: 'body-input',
    spellcheck: 'false',
    placeholder: '正文使用 Markdown（GFM：表格、任务列表、删除线）',
    oninput: () => {
      state.dirty = true
      schedulePreview()
    },
  })
  textarea.value = doc.body ?? ''

  const preview = h('div', {
    class: 'preview-body prose',
    id: 'preview',
    hidden: true,
  })

  const tabs = h(
    'div',
    { class: 'editor-tabs' },
    h(
      'div',
      {
        class: `tab${state.tab === 'write' ? ' active' : ''}`,
        onClick: () => setTab('write'),
      },
      '编写',
    ),
    h(
      'div',
      {
        class: `tab${state.tab === 'preview' ? ' active' : ''}`,
        onClick: () => setTab('preview'),
      },
      '预览',
    ),
  )

  const toolbar = h(
    'div',
    { class: 'editor-toolbar' },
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
        { type: 'button', onClick: () => insertSnippet(textarea, snippet) },
        label,
      ),
    ),
    h(
      'button',
      { type: 'button', onClick: () => pickBodyImage(textarea) },
      '图片',
    ),
  )

  const mainPane = h(
    'div',
    { class: 'editor-main' },
    titleInput,
    tabs,
    toolbar,
    textarea,
    preview,
  )

  const settings = h('aside', { class: 'settings-panel' })
  for (const group of GROUP_ORDER) {
    const groupFields = settingsFields.filter((field) => field.group === group)
    if (!groupFields.length) continue
    settings.append(
      h(
        'div',
        { class: 'panel-section' },
        h('div', { class: 'panel-section-title' }, group),
        ...groupFields.map((field) =>
          fieldControl(field, doc.frontmatter?.[field.key]),
        ),
      ),
    )
  }

  body.append(h('div', { class: 'editor-grid' }, mainPane, settings))

  if (state.tab === 'preview') setTab('preview')
  else updatePreview()

  if (state.locale !== 'zh' && doc.file && doc.source === 'zh') {
    body.prepend(
      h(
        'div',
        { class: 'notice', style: 'margin:12px 20px 0' },
        `这份内容还没有 ${state.locale} 译文，当前显示默认语言原文；保存会写入 ${state.locale} 目录。`,
      ),
    )
  }
}

function updateEditorHeader() {
  const doc = state.doc
  const label = state.doc?.file
    ? `${TYPE_LABELS[state.type]} · ${doc.file}`
    : `新建${TYPE_LABELS[state.type] ?? ''}`
  const path = doc.file
    ? `content/${dirOf(state.type)}/${state.locale === 'zh' ? '' : `${state.locale}/`}${doc.file}`
    : '保存后写入磁盘'

  setHeader({
    title: label,
    subtitle: path,
    actions: [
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
        ? h(
            'button',
            { class: 'btn danger', onClick: deleteCurrent },
            icon('trash', 14),
            '删除',
          )
        : null,
    ],
  })
}

function setTab(tab) {
  state.tab = tab
  const tabs = document.querySelectorAll('.tab')
  if (tabs[0]) tabs[0].classList.toggle('active', tab === 'write')
  if (tabs[1]) tabs[1].classList.toggle('active', tab === 'preview')
  const textarea = document.querySelector('#body-input')
  const preview = document.querySelector('#preview')
  const toolbar = document.querySelector('.editor-toolbar')
  if (!textarea || !preview) return
  const writing = tab === 'write'
  textarea.hidden = !writing
  if (toolbar) toolbar.hidden = !writing
  preview.hidden = writing
  if (!writing) updatePreview()
}

async function deleteCurrent() {
  if (!state.doc?.file) return
  if (!confirm(`确认删除 ${state.doc.file}？文件会从磁盘移除。`)) return
  try {
    await api(`/api/doc?type=${state.type}&locale=${state.locale}`, {
      method: 'DELETE',
      body: JSON.stringify({ file: state.doc.file }),
    })
    toast('已删除')
    await showList()
  } catch (error) {
    toast(error.message, 'error')
  }
}

/* ---------- 字段控件 ---------- */

function fieldControl(field, rawValue) {
  const value = (() => {
    switch (field.type) {
      case 'bool':
        return rawValue === true
      case 'datetime':
        return toLocalInput(rawValue)
      case 'tags':
        return Array.isArray(rawValue) ? rawValue.join(', ') : (rawValue ?? '')
      default:
        return rawValue === undefined || rawValue === null ? '' : String(rawValue)
    }
  })()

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

  let input

  if (field.type === 'textarea') {
    input = h('textarea', {
      rows: 3,
      'data-field': field.key,
      placeholder: field.placeholder ?? '',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
  } else if (field.type === 'category') {
    input = h('input', {
      type: 'text',
      list: 'category-options',
      'data-field': field.key,
      placeholder: '对应 categories.json',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
    return h(
      'div',
      { class: 'field' },
      h('label', {}, field.label),
      input,
      h(
        'datalist',
        { id: 'category-options' },
        ...(state.info.categories ?? []).map((item) =>
          h('option', { value: item.slug }, item.name),
        ),
      ),
    )
  } else if (field.type === 'image') {
    input = h('input', {
      type: 'text',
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
      { class: 'field' },
      h('label', {}, field.label),
      h('div', { class: 'image-row' }, input, picker),
    )
  } else {
    input = h('input', {
      type:
        field.type === 'number'
          ? 'number'
          : field.type === 'datetime'
            ? 'datetime-local'
            : 'text',
      'data-field': field.key,
      placeholder: field.placeholder ?? '',
      oninput: () => {
        state.dirty = true
      },
    })
    input.value = value
  }

  return h('div', { class: 'field' }, h('label', {}, field.label), input)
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

  return {
    frontmatter,
    body: document.querySelector('#body-input')?.value ?? '',
  }
}

/* ---------- 保存 ---------- */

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
      { method: 'PUT', body: JSON.stringify({ file, frontmatter, body }) },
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
    updateEditorHeader()
    const draftBox = document.querySelector('[data-field="draft"]')
    if (draftBox) draftBox.checked = frontmatter.draft === true
    if (wasNew) renderEditor()
    toast(`已保存 ${result.path}`)
  } catch (error) {
    toast(error.message, 'error')
  }
}

/* ---------- 正文工具 ---------- */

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

function schedulePreview() {
  clearTimeout(state.previewTimer)
  state.previewTimer = setTimeout(updatePreview, 500)
}

async function updatePreview() {
  const body = document.querySelector('#body-input')?.value
  const preview = document.querySelector('#preview')
  if (body === undefined || !preview) return
  if (!body.trim()) {
    preview.innerHTML = '<p class="empty">正文为空</p>'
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

/* ---------- JSON 配置 ---------- */

async function showJson() {
  state.view = 'json'
  renderMenu()
  setHeader({ title: TYPE_LABELS[state.type] ?? state.type })
  pageBody().classList.remove('padded')
  pageBody().innerHTML = ''
  pageBody().append(h('div', { class: 'empty' }, '加载中…'))

  try {
    const payload = await api(
      `/api/json?type=${state.type}&locale=${state.locale}`,
    )
    renderJson(payload)
  } catch (error) {
    pageBody().innerHTML = ''
    pageBody().append(h('div', { class: 'empty' }, `加载失败：${error.message}`))
  }
}

function renderJson(payload) {
  const localized = isLocalizedType(state.type)
  setHeader({
    title: TYPE_LABELS[state.type] ?? state.type,
    subtitle: `content/${payload.file}`,
    actions: [
      localeSelect(
        async (locale) => {
          state.locale = locale
          await showJson()
        },
        !localized,
      ),
      h('button', { class: 'btn', onClick: formatJson }, '格式化'),
      h('button', { class: 'btn primary', onClick: saveJson }, '保存'),
    ],
  })

  const body = pageBody()
  body.innerHTML = ''
  body.classList.remove('padded')

  if (payload.inherited) {
    body.append(
      h(
        'div',
        { class: 'notice', style: 'margin:12px 20px 0' },
        `${state.locale} 还没有独立文件，下面是默认语言内容；保存后写入 ${payload.file}。`,
      ),
    )
  }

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

  body.append(
    h('div', { class: 'json-grid' }, input, preview),
  )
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
        ...data.map((item) => h('span', { class: 'chip' }, `${item.title} → ${item.href}`)),
      ),
    )
    return wrap
  }

  if (type === 'says' && Array.isArray(data)) {
    for (const item of data) {
      wrap.append(
        h(
          'div',
          { class: 'json-card' },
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
          { class: 'json-card' },
          h('div', { class: 'name' }, group.name),
          h('div', { class: 'sub' }, `${group.links?.length ?? 0} 个链接`),
          h(
            'div',
            { class: 'chips' },
            ...(group.links ?? []).map((link) =>
              h('span', { class: 'chip' }, `${link.name} ↗`),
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
    const result = await api(
      `/api/json?type=${state.type}&locale=${state.locale}`,
      { method: 'PUT', body: JSON.stringify({ data }) },
    )
    state.dirty = false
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
    if (JSON_TYPES.has(state.type) && state.view === 'json') saveJson()
    else if (state.view === 'editor') saveDoc()
  }
})

async function applyHash() {
  const raw = decodeURIComponent(location.hash.replace(/^#/, ''))
  if (!raw) return
  if (raw === 'dashboard') return showDashboard()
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
  await showDashboard()
  await applyHash()
}

boot()
