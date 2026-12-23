<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import repositoryData from './generated/repositories.json'
import contributionData from './generated/contributions.json'

const year = new Date().getFullYear()
const repositories = repositoryData.repositories
const query = ref('')
const activeLanguage = ref('全部')
const activeTopic = ref('全部')
const sortBy = ref('updated')
const showArchived = ref(false)
const selectedRepository = ref(null)
const menuOpen = ref(false)
const closeButton = ref(null)
const activeContributionDay = ref(null)
let repositoryTrigger

const principles = [
  { title: '保持好奇', english: 'STAY CURIOUS', description: '从一个问题出发，在代码与实验中不断寻找新的答案。' },
  { title: '注重细节', english: 'CRAFT WITH CARE', description: '认真对待每一次提交，让清晰、可靠与体验成为作品的一部分。' },
  { title: '长期主义', english: 'THINK LONG TERM', description: '让项目在时间中持续演进，也让每一步创造都有迹可循。' },
]

const contributionsAvailable = contributionData.status === 'ok' && contributionData.weeks.length > 0
const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']
const contributionLevelColors = {
  NONE: '#292e29',
  FIRST_QUARTILE: '#3d541c',
  SECOND_QUARTILE: '#6f9127',
  THIRD_QUARTILE: '#a9d63f',
  FOURTH_QUARTILE: '#d9ff63',
}
const contributionMonths = (() => {
  let previousMonth = -1
  return contributionData.weeks.map((week) => {
    const month = new Date(`${week.firstDay}T00:00:00Z`).getUTCMonth()
    const label = month !== previousMonth ? `${month + 1}月` : ''
    previousMonth = month
    return { label, key: week.firstDay }
  })
})()

const languagePalette = {
  Vue: '#d4b8ff',
  TypeScript: '#a8c8ff',
  JavaScript: '#f6d66f',
  Go: '#9ee8e1',
  'C++': '#ffb4c8',
  C: '#c5cbd3',
  CSS: '#ffbd8a',
  HTML: '#ff9e85',
  Shell: '#b8dda0',
}

const dataUnavailable = repositoryData.status === 'unavailable'
const totalStars = repositories.reduce((total, repository) => total + repository.stargazers_count, 0)
const latestRepository = [...repositories].sort(byRecentPush)[0] ?? null

const languageCounts = computed(() => {
  const counts = new Map()
  repositories.forEach((repository) => {
    const language = repository.language || '未标注'
    counts.set(language, (counts.get(language) || 0) + 1)
  })
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const topics = computed(() => {
  const counts = new Map()
  repositories.forEach((repository) => {
    repository.topics.forEach((topic) => counts.set(topic, (counts.get(topic) || 0) + 1))
  })
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 12)
})

const featuredRepositories = computed(() =>
  repositories
    .filter((repository) => !repository.fork && !repository.archived)
    .sort((a, b) => byRecentPush(a, b) || b.stargazers_count - a.stargazers_count)
    .slice(0, 3),
)

const recentRepositories = computed(() =>
  [...repositories].sort(byRecentPush).slice(0, 5),
)

const filteredRepositories = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase()
  return repositories
    .filter((repository) => showArchived.value || !repository.archived)
    .filter((repository) => activeLanguage.value === '全部' || (repository.language || '未标注') === activeLanguage.value)
    .filter((repository) => activeTopic.value === '全部' || repository.topics.includes(activeTopic.value))
    .filter((repository) => {
      if (!keyword) return true
      return [repository.name, repository.description, repository.language, ...repository.topics]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(keyword)
    })
    .sort((a, b) => {
      if (sortBy.value === 'stars') return b.stargazers_count - a.stargazers_count || byRecentPush(a, b)
      if (sortBy.value === 'name') return a.name.localeCompare(b.name)
      return byRecentPush(a, b)
    })
})

function byRecentPush(a, b) {
  return new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at)
}

function formatDate(value) {
  if (!value) return '未记录'
  return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}

function formatDateTime(value) {
  if (!value) return '尚未同步'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value))
}

function repositoryInitials(name) {
  return name.slice(0, 2).toUpperCase()
}

function languageColor(language) {
  return languagePalette[language] || '#d9ff63'
}

function openRepository(repository, event) {
  repositoryTrigger = event.currentTarget
  selectedRepository.value = repository
}

function closeRepository() {
  selectedRepository.value = null
  nextTick(() => repositoryTrigger?.focus())
}

function resetFilters() {
  query.value = ''
  activeLanguage.value = '全部'
  activeTopic.value = '全部'
  showArchived.value = false
}

function selectLanguage(language) {
  activeLanguage.value = language
  activeTopic.value = '全部'
  nextTick(() => document.getElementById('all-projects')?.scrollIntoView({ behavior: 'smooth' }))
}

function selectTopic(topic) {
  activeLanguage.value = '全部'
  activeTopic.value = topic
  nextTick(() => document.getElementById('all-projects')?.scrollIntoView({ behavior: 'smooth' }))
}

function contributionDayLabel(day) {
  const date = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${day.date}T00:00:00Z`))
  return `${date} · ${day.count} 次贡献`
}

function contributionDayStyle(day) {
  return { backgroundColor: contributionLevelColors[day.level] || contributionLevelColors.NONE }
}

function selectContributionDay(day) {
  activeContributionDay.value = day
}

function onKeydown(event) {
  if (event.key !== 'Escape') return
  if (selectedRepository.value) closeRepository()
  menuOpen.value = false
}

watch(selectedRepository, (repository) => {
  document.body.style.overflow = repository ? 'hidden' : ''
  if (repository) nextTick(() => closeButton.value?.focus())
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="min-h-screen overflow-hidden bg-[#f4f5ef] font-sans text-[#151815] antialiased">
    <header class="fixed inset-x-0 top-0 z-40 border-b border-[#151815]/8 bg-[#f4f5ef]/90 backdrop-blur-xl">
      <div class="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-6 md:px-12">
        <a href="#" class="relative z-50 text-2xl font-850 tracking-[-0.07em] no-underline text-inherit" aria-label="NULL 首页" @click="menuOpen = false">
          NULL<span class="text-[#719500]">.</span>
        </a>
        <nav class="hidden items-center gap-9 text-sm font-600 md:flex" aria-label="主导航">
          <a href="#projects" class="text-inherit no-underline transition-opacity hover:opacity-45">项目</a>
          <a href="#activity" class="text-inherit no-underline transition-opacity hover:opacity-45">最近更新</a>
          <a href="#about" class="text-inherit no-underline transition-opacity hover:opacity-45">关于</a>
          <a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="flex items-center gap-2 rounded-full bg-[#151815] px-5 py-2.5 text-white no-underline transition-transform hover:-translate-y-0.5">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <button type="button" class="relative z-50 grid h-11 w-11 place-items-center border-0 bg-transparent p-0 text-inherit md:hidden" :aria-expanded="menuOpen" aria-controls="mobile-navigation" aria-label="切换导航菜单" @click="menuOpen = !menuOpen">
          <span class="relative block h-4 w-6">
            <span class="absolute left-0 top-0 h-[2px] w-6 bg-current transition-transform" :class="{ 'translate-y-[7px] rotate-45': menuOpen }"></span>
            <span class="absolute bottom-0 left-0 h-[2px] w-6 bg-current transition-transform" :class="{ '-translate-y-[7px] -rotate-45': menuOpen }"></span>
          </span>
        </button>
      </div>
      <Transition name="menu">
        <nav v-if="menuOpen" id="mobile-navigation" class="absolute inset-x-0 top-full border-b border-[#151815]/10 bg-[#f4f5ef] px-6 py-6 shadow-xl md:hidden" aria-label="移动端导航">
          <a href="#projects" class="block border-b border-[#151815]/10 py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">项目</a>
          <a href="#activity" class="block border-b border-[#151815]/10 py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">最近更新</a>
          <a href="#about" class="block py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">关于</a>
        </nav>
      </Transition>
    </header>

    <main>
      <section class="relative mx-auto max-w-[1440px] px-6 pb-20 pt-36 md:px-12 md:pb-24 md:pt-44">
        <div class="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#d9ff63] opacity-45 blur-3xl"></div>
        <div class="relative grid items-center gap-16 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <p class="hero-enter mb-8 flex items-center gap-3 text-xs font-700 tracking-[0.22em] text-[#5f645b]">
              <span class="h-2 w-2 animate-pulse rounded-full bg-[#789e00] shadow-[0_0_0_5px_rgba(120,158,0,0.12)]"></span>
              OPEN SOURCE PORTAL — {{ year }}
            </p>
            <h1 class="hero-enter hero-delay-1 m-0 text-[clamp(3.5rem,7.5vw,7.3rem)] font-750 leading-[1.02] tracking-[-0.075em]">
              让代码，<br />
              <span class="relative inline-block">成为创造。<span class="absolute bottom-[0.08em] left-0 -z-10 h-[0.22em] w-full bg-[#c9f44f]"></span></span>
            </h1>
            <p class="hero-enter hero-delay-2 mb-0 mt-8 max-w-[560px] text-base leading-8 text-[#61675d] md:mt-10 md:text-lg">
              汇集 NULL 的开源项目、技术实验与持续演进。<br class="hidden md:block" />
              所有项目与数据来自 GitHub，呈现真实、公开的开发状态。
            </p>
            <div class="hero-enter hero-delay-3 mt-10 flex flex-wrap items-center gap-6 md:mt-12">
              <a href="#projects" class="group flex items-center gap-5 rounded-full bg-[#151815] px-7 py-4 text-sm font-650 text-white no-underline shadow-[0_12px_30px_rgba(21,24,21,0.16)] transition-transform hover:-translate-y-1">
                浏览项目 <span class="grid h-7 w-7 place-items-center rounded-full bg-[#d9ff63] text-[#151815] transition-transform group-hover:translate-y-0.5" aria-hidden="true">↓</span>
              </a>
              <a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="text-xs font-700 tracking-[0.12em] text-[#596153] no-underline hover:underline">@OPEN-NULL-HK ↗</a>
            </div>
          </div>

          <div class="hero-enter hero-delay-2 relative mx-auto w-full max-w-[460px]">
            <div class="absolute -inset-5 rounded-[36px] border border-[#151815]/10"></div>
            <div class="relative overflow-hidden rounded-[28px] bg-[#151815] p-7 pb-20 text-white shadow-[0_30px_80px_rgba(21,24,21,0.22)] md:p-9 md:pb-20">
              <div class="flex items-center justify-between text-[10px] font-700 tracking-[0.18em] text-[#9fa79b]">
                <span>GITHUB / OPEN SOURCE</span><span class="h-2 w-2 rounded-full bg-[#d9ff63]"></span>
              </div>
              <p class="mb-0 mt-14 text-6xl font-800 tracking-[-0.08em]">NULL<span class="text-[#d9ff63]">.</span></p>
              <p class="mt-3 text-xs leading-6 text-[#aeb5aa]">IDEAS INTO CODE.<br />CODE INTO POSSIBILITIES.</p>
              <div class="mt-12 grid grid-cols-3 gap-3 border-t border-[#343934] pt-6">
                <div><p class="m-0 text-2xl font-700">{{ dataUnavailable ? '—' : repositories.length }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.14em] text-[#899184]">项目</p></div>
                <div><p class="m-0 text-2xl font-700">{{ dataUnavailable ? '—' : languageCounts.length }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.14em] text-[#899184]">语言</p></div>
                <div><p class="m-0 text-2xl font-700">{{ dataUnavailable ? '—' : totalStars }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.14em] text-[#899184]">STARS</p></div>
              </div>
            </div>
            <div v-if="latestRepository" class="absolute -bottom-7 -left-3 right-8 rounded-2xl border border-[#151815] bg-[#d9ff63] px-5 py-4 shadow-[5px_5px_0_#151815] md:-left-8">
              <p class="m-0 text-[9px] font-750 tracking-[0.16em]">LATEST ACTIVITY</p>
              <p class="mb-0 mt-1 truncate font-mono text-sm font-700">{{ latestRepository.name }} <span class="font-normal opacity-60">/ {{ formatDate(latestRepository.pushed_at) }}</span></p>
            </div>
          </div>
        </div>
      </section>

      <div class="mt-8 overflow-hidden border-y border-[#151815] bg-[#d9ff63] py-4" aria-hidden="true">
        <div class="marquee flex w-max items-center gap-8 whitespace-nowrap text-xs font-800 tracking-[0.18em]">
          <span v-for="index in 2" :key="index" class="flex items-center gap-8">OPEN SOURCE <i class="not-italic">✳</i> REAL PROJECTS <i class="not-italic">✳</i> CONTINUOUS EXPLORATION <i class="not-italic">✳</i> BUILT IN PUBLIC <i class="not-italic">✳</i> OPEN SOURCE <i class="not-italic">✳</i> REAL PROJECTS <i class="not-italic">✳</i> CONTINUOUS EXPLORATION <i class="not-italic">✳</i> BUILT IN PUBLIC <i class="not-italic">✳</i></span>
        </div>
      </div>

      <section id="projects" class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
        <div class="mb-12 grid gap-8 md:mb-16 md:grid-cols-2 md:items-end">
          <div>
            <p class="mb-6 text-[10px] font-750 tracking-[0.24em] text-[#6e7568]">01 / SELECTED REPOSITORIES</p>
            <h2 class="m-0 text-5xl font-720 tracking-[-0.06em] md:text-7xl">精选项目<span class="text-[#8aaf16]">.</span></h2>
          </div>
          <div class="md:justify-self-end">
            <p class="m-0 max-w-[440px] text-sm leading-7 text-[#687063]">公开项目、真实状态、持续演进。每个仓库都直接连接 GitHub，记录正在发生的创造。</p>
            <p class="mb-0 mt-3 text-[10px] tracking-[0.1em] text-[#858c80]">数据同步：{{ formatDateTime(repositoryData.fetchedAt) }}</p>
          </div>
        </div>

        <div v-if="featuredRepositories.length" class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="repository in featuredRepositories" :key="repository.name" class="min-w-0">
            <button type="button" class="group block w-full cursor-pointer overflow-hidden rounded-2xl border-0 p-0 text-left shadow-[0_8px_30px_rgba(21,24,21,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_45px_rgba(21,24,21,0.13)]" :aria-label="`查看仓库：${repository.name}`" @click="openRepository(repository, $event)">
              <div class="relative aspect-[1.4] overflow-hidden p-6" :style="{ backgroundColor: languageColor(repository.language) }">
                <div class="flex items-center justify-between text-[10px] font-750 tracking-[0.16em]"><span>{{ repository.language || 'REPOSITORY' }}</span><span>PUBLIC</span></div>
                <div class="absolute inset-0 grid place-items-center">
                  <div class="absolute h-[55%] w-[55%] rounded-full border border-[#151815]/25 transition-transform duration-500 group-hover:scale-125"></div>
                  <div class="absolute h-[36%] w-[36%] rotate-45 border border-[#151815]/40 transition-transform duration-500 group-hover:rotate-90"></div>
                  <span class="relative font-mono text-6xl font-800 tracking-[-0.08em]">{{ repositoryInitials(repository.name) }}</span>
                </div>
                <span class="absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-[#151815] text-lg text-white transition-transform group-hover:rotate-45" aria-hidden="true">↗</span>
              </div>
              <div class="bg-white p-6 md:p-7">
                <div class="flex items-center gap-3 font-mono text-xs text-[#687063]"><span>★ {{ repository.stargazers_count }}</span><span>⑂ {{ repository.forks_count }}</span></div>
                <h3 class="m-0 mt-4 break-words font-mono text-2xl font-700 tracking-[-0.04em]">{{ repository.name }}</h3>
                <p class="mb-0 mt-4 line-clamp-2 text-sm leading-6 text-[#687063]">{{ repository.description || '暂未提供项目简介。' }}</p>
                <p class="mb-0 mt-6 text-[10px] tracking-[0.12em] text-[#858c80]">更新于 {{ formatDate(repository.pushed_at) }}</p>
              </div>
            </button>
          </article>
          <aside v-if="featuredRepositories.length < 3" class="min-h-[420px] overflow-hidden rounded-2xl bg-[#151815] p-8 text-white md:p-10" :class="{ 'lg:col-span-2': featuredRepositories.length === 1 }">
            <div class="flex h-full flex-col justify-between gap-12">
              <div class="flex items-center justify-between text-[10px] font-750 tracking-[0.18em] text-[#9fa79b]"><span>DATA SOURCE / GITHUB REST API</span><span class="h-2 w-2 rounded-full bg-[#d9ff63]"></span></div>
              <div><h3 class="m-0 text-3xl font-700 leading-tight tracking-[-0.045em] md:text-4xl">真实数据，<br />每日同步。</h3><p class="mb-0 mt-5 max-w-[480px] text-sm leading-7 text-[#aeb5aa]">项目列表在构建时通过 GitHub REST API 生成。无需访问者请求 API，也不会在网页中暴露访问令牌。</p></div>
              <div class="grid grid-cols-3 gap-4 border-t border-[#343934] pt-6"><div><p class="m-0 text-xl font-700">{{ repositories.length }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.12em] text-[#899184]">公开项目</p></div><div><p class="m-0 text-xl font-700">{{ totalStars }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.12em] text-[#899184]">累计 STARS</p></div><div><p class="m-0 text-sm font-700 md:text-xl">{{ formatDate(repositoryData.fetchedAt) }}</p><p class="mb-0 mt-1 text-[8px] tracking-[0.12em] text-[#899184]">最近同步</p></div></div>
              <a :href="repositoryData.source" target="_blank" rel="noopener noreferrer" class="w-fit text-[10px] font-700 tracking-[0.14em] text-[#d9ff63] no-underline hover:underline">查看公开数据源 ↗</a>
            </div>
          </aside>
        </div>
        <div v-else class="rounded-3xl border border-[#151815]/10 bg-white px-8 py-16 text-center">
          <p class="m-0 text-2xl font-650">{{ dataUnavailable ? '项目数据暂时不可用。' : '公开项目正在准备中。' }}</p>
          <a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="mt-6 inline-block rounded-full bg-[#151815] px-6 py-3 text-sm text-white no-underline">前往 GitHub ↗</a>
        </div>

        <div id="all-projects" class="mt-24 scroll-mt-28">
          <div class="flex flex-col gap-4 border-b border-[#151815]/15 pb-7 md:flex-row md:items-end md:justify-between">
            <div><p class="mb-3 text-[10px] font-750 tracking-[0.2em] text-[#6e7568]">ALL PUBLIC REPOSITORIES</p><h2 class="m-0 text-4xl font-700 tracking-[-0.05em]">全部项目</h2></div>
            <p class="m-0 text-xs text-[#737b6e]">{{ filteredRepositories.length }} / {{ repositories.length }} 个项目</p>
          </div>

          <div class="mt-7 grid gap-3 md:grid-cols-[1fr_auto_auto]">
            <label class="relative block"><span class="sr-only">搜索项目</span><input v-model="query" type="search" placeholder="搜索名称、简介或主题…" class="h-12 w-full rounded-full border border-[#c9cec4] bg-transparent px-5 text-sm outline-none transition-colors placeholder:text-[#8a9185] focus:border-[#151815]" /></label>
            <select v-if="topics.length" v-model="activeTopic" aria-label="按主题筛选" class="h-12 rounded-full border border-[#c9cec4] bg-[#f4f5ef] px-5 text-sm outline-none focus:border-[#151815]"><option value="全部">全部主题</option><option v-for="topic in topics" :key="topic.name" :value="topic.name">{{ topic.name }} ({{ topic.count }})</option></select>
            <select v-model="sortBy" aria-label="项目排序方式" class="h-12 rounded-full border border-[#c9cec4] bg-[#f4f5ef] px-5 text-sm outline-none focus:border-[#151815]"><option value="updated">最近更新</option><option value="stars">Stars 最多</option><option value="name">名称排序</option></select>
          </div>
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" class="cursor-pointer rounded-full border px-4 py-2 text-xs transition-all" :class="activeLanguage === '全部' ? 'border-[#151815] bg-[#151815] text-white' : 'border-[#c9cec4] bg-transparent text-[#5f665b] hover:border-[#151815]'" @click="activeLanguage = '全部'">全部语言</button>
            <button v-for="language in languageCounts" :key="language.name" type="button" class="cursor-pointer rounded-full border px-4 py-2 text-xs transition-all" :class="activeLanguage === language.name ? 'border-[#151815] bg-[#151815] text-white' : 'border-[#c9cec4] bg-transparent text-[#5f665b] hover:border-[#151815]'" @click="activeLanguage = activeLanguage === language.name ? '全部' : language.name">{{ language.name }} <span class="ml-1 opacity-50">{{ language.count }}</span></button>
            <label class="ml-auto flex cursor-pointer items-center gap-2 text-xs text-[#687063]"><input v-model="showArchived" type="checkbox" class="accent-[#151815]" />显示归档项目</label>
          </div>

          <div v-if="filteredRepositories.length" class="mt-8 border-t border-[#151815]/15">
            <button v-for="repository in filteredRepositories" :key="repository.name" type="button" class="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-5 border-0 border-b border-[#151815]/15 bg-transparent px-2 py-7 text-left text-inherit transition-colors hover:bg-white/60 md:grid-cols-[minmax(180px,.7fr)_1.3fr_auto] md:px-5" @click="openRepository(repository, $event)">
              <div class="min-w-0"><h3 class="m-0 break-words font-mono text-xl font-700 tracking-[-0.03em] transition-transform group-hover:translate-x-1">{{ repository.name }}</h3><div class="mt-2 flex flex-wrap gap-2"><span v-if="repository.archived" class="rounded-full bg-[#e0e2db] px-2 py-0.5 text-[9px]">已归档</span><span v-if="repository.fork" class="rounded-full bg-[#e0e2db] px-2 py-0.5 text-[9px]">FORK</span></div></div>
              <p class="col-span-2 m-0 line-clamp-2 text-sm leading-6 text-[#687063] md:col-span-1">{{ repository.description || '暂未提供项目简介。' }}</p>
              <div class="col-start-2 row-start-1 flex items-center gap-5 text-xs text-[#687063] md:col-start-auto md:row-start-auto"><span class="hidden items-center gap-2 lg:flex"><i class="h-2 w-2 rounded-full" :style="{ backgroundColor: languageColor(repository.language) }"></i>{{ repository.language || '未标注' }}</span><span>★ {{ repository.stargazers_count }}</span><span class="hidden sm:inline">{{ formatDate(repository.pushed_at) }}</span><span class="text-lg text-[#151815] transition-transform group-hover:rotate-45">↗</span></div>
            </button>
          </div>
          <div v-else class="mt-8 rounded-2xl border border-dashed border-[#aeb5aa] px-6 py-14 text-center"><p class="m-0 text-lg">没有符合条件的项目。</p><button type="button" class="mt-5 cursor-pointer rounded-full border-0 bg-[#151815] px-5 py-2.5 text-xs text-white" @click="resetFilters">清除筛选</button></div>
        </div>
      </section>

      <section id="activity" class="border-y border-[#151815]/10 bg-[#ebece5]">
        <div class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
          <div class="mb-12">
            <p class="mb-6 text-[10px] font-750 tracking-[0.24em] text-[#6e7568]">02 / ACTIVITY & CONTRIBUTIONS</p>
            <h2 class="m-0 text-5xl font-720 leading-[1.08] tracking-[-0.06em] md:text-6xl">持续发生<span class="text-[#8aaf16]">.</span></h2>
          </div>

          <section v-if="contributionsAvailable" class="mb-16 rounded-3xl bg-[#151815] p-7 text-white md:p-10" aria-label="过去一年 GitHub 贡献">
            <div class="grid items-center gap-10 lg:grid-cols-[.3fr_.7fr]">
              <div>
                <p class="m-0 text-[10px] font-750 tracking-[0.18em] text-[#9fa79b]">ANNUAL CONTRIBUTIONS</p>
                <p class="mb-0 mt-6 text-7xl font-780 leading-none tracking-[-0.07em] text-[#d9ff63]">{{ contributionData.totalContributions }}</p>
                <p class="mb-0 mt-4 text-sm font-650">contributions in the last year</p>
                <p class="mb-0 mt-2 text-xs text-[#aeb5aa]">过去一年贡献</p>
                <p class="mb-0 mt-6 text-[10px] leading-5 text-[#899184]">{{ formatDate(contributionData.startedAt) }} — {{ formatDate(contributionData.endedAt) }}<br />同步于 {{ formatDate(contributionData.fetchedAt) }}</p>
                <a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="mt-6 inline-block text-[10px] font-700 tracking-[0.14em] text-[#d9ff63] no-underline hover:underline">查看 GitHub 主页 ↗</a>
              </div>

              <div class="min-w-0">
                <div class="overflow-x-auto pb-3">
                  <div class="min-w-[710px]">
                    <div class="ml-[25px] flex gap-[3px] text-[9px] text-[#899184]"><span v-for="month in contributionMonths" :key="month.key" class="w-[10px] shrink-0 whitespace-nowrap">{{ month.label }}</span></div>
                    <div class="mt-2 flex">
                      <div class="mr-[9px] grid w-4 grid-rows-7 gap-[3px] text-[8px] text-[#899184]"><span v-for="(label, index) in weekdayLabels" :key="label" class="h-[10px] leading-[10px]">{{ [1, 3, 5].includes(index) ? label : '' }}</span></div>
                      <div class="flex gap-[3px]">
                        <div v-for="week in contributionData.weeks" :key="week.firstDay" class="grid grid-rows-7 gap-[3px]">
                          <button v-for="day in week.days" :key="day.date" type="button" class="h-[10px] w-[10px] cursor-pointer rounded-[2px] border-0 p-0 transition-transform hover:scale-125 focus:relative focus:z-10" :style="contributionDayStyle(day)" :title="contributionDayLabel(day)" :aria-label="contributionDayLabel(day)" @click="selectContributionDay(day)" @focus="selectContributionDay(day)"></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="mt-4 flex flex-wrap items-center justify-between gap-4 text-[10px] text-[#9fa79b]">
                  <p class="m-0 min-h-4">{{ activeContributionDay ? contributionDayLabel(activeContributionDay) : '选择日期查看贡献详情' }}</p>
                  <div class="flex items-center gap-1.5"><span class="mr-1">Less</span><span v-for="color in Object.values(contributionLevelColors)" :key="color" class="h-[10px] w-[10px] rounded-[2px]" :style="{ backgroundColor: color }"></span><span class="ml-1">More</span></div>
                </div>
              </div>
            </div>
          </section>
          <div v-else class="mb-16 rounded-3xl bg-[#151815] px-8 py-12 text-white"><p class="m-0 text-xl font-650">贡献数据暂不可用</p><p class="mb-0 mt-3 text-sm text-[#aeb5aa]">仓库项目与最近更新不受影响。</p></div>

          <div class="grid gap-16 lg:grid-cols-2 lg:gap-24">
            <div>
              <p class="mb-4 text-[10px] font-750 tracking-[0.2em] text-[#6e7568]">REPOSITORY UPDATES</p>
              <h3 class="m-0 text-4xl font-700 tracking-[-0.05em]">最近更新<span class="text-[#8aaf16]">.</span></h3>
              <p class="mb-0 mt-6 max-w-[420px] text-sm leading-7 text-[#687063]">按仓库最近推送时间排列，呈现公开项目真实的活跃轨迹。</p>
              <div class="mt-10 border-t border-[#151815]/20">
                <button v-for="repository in recentRepositories" :key="repository.name" type="button" class="group flex w-full cursor-pointer items-center justify-between gap-4 border-0 border-b border-[#151815]/20 bg-transparent px-0 py-6 text-left text-inherit" @click="openRepository(repository, $event)">
                  <div class="min-w-0"><p class="m-0 truncate font-mono text-lg font-650 transition-transform group-hover:translate-x-1">{{ repository.name }}</p><p class="mb-0 mt-2 text-[10px] tracking-[0.12em] text-[#737b6e]">{{ repository.language || '未标注' }} · {{ formatDate(repository.pushed_at) }}</p></div><span class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#151815]/20 transition-transform group-hover:rotate-45">↗</span>
                </button>
                <p v-if="!recentRepositories.length" class="text-sm text-[#687063]">暂无公开项目更新记录。</p>
              </div>
            </div>

            <div>
              <div class="rounded-3xl bg-white p-7 md:p-9">
                <p class="m-0 text-[10px] font-750 tracking-[0.18em] text-[#737b6e]">LANGUAGES</p>
                <h3 class="m-0 mt-3 text-2xl font-700 tracking-[-0.04em]">技术分布</h3>
                <div class="mt-8 space-y-5">
                  <button v-for="language in languageCounts" :key="language.name" type="button" class="block w-full cursor-pointer border-0 bg-transparent p-0 text-left" @click="selectLanguage(language.name)">
                    <span class="flex justify-between text-xs"><span class="font-650">{{ language.name }}</span><span class="text-[#737b6e]">{{ language.count }} 个项目</span></span>
                    <span class="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#e8eae4]"><span class="block h-full rounded-full" :style="{ width: `${language.count / repositories.length * 100}%`, backgroundColor: languageColor(language.name) }"></span></span>
                  </button>
                  <p v-if="!languageCounts.length" class="m-0 text-sm text-[#687063]">暂无语言数据。</p>
                </div>
                <p class="mb-0 mt-7 text-[10px] leading-5 text-[#858c80]">按公开项目数量统计，不代表代码量比例。点击查看对应项目。</p>
                <div v-if="topics.length" class="mt-8 border-t border-[#151815]/10 pt-7"><p class="m-0 mb-4 text-[10px] font-750 tracking-[0.18em] text-[#737b6e]">TOPICS</p><div class="flex flex-wrap gap-2"><button v-for="topic in topics" :key="topic.name" type="button" class="cursor-pointer rounded-full bg-[#eef0e9] px-3 py-1.5 text-[10px] text-[#596153]" @click="selectTopic(topic.name)">#{{ topic.name }}</button></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" class="bg-[#151815] text-white">
        <div class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
          <div class="grid gap-10 border-b border-[#343934] pb-16 md:grid-cols-2 md:pb-24">
            <div><p class="mb-8 text-[10px] font-700 tracking-[0.24em] text-[#a8b89b]">03 / ABOUT NULL</p><h2 class="m-0 text-5xl font-700 leading-[1.12] tracking-[-0.06em] md:text-7xl">开放代码。<br />持续创造。</h2></div>
            <div class="flex flex-col justify-end"><p class="m-0 max-w-[470px] text-lg leading-9 text-[#d3d8cf]">NULL 是一个持续实验的开源空间。</p><p class="mb-0 mt-5 max-w-[470px] text-sm leading-8 text-[#9fa79b]">项目可能处于不同发展阶段，但每一次提交、每一个想法，都构成持续创造的一部分。这里呈现真实项目，也保留探索过程中的不完美。</p></div>
          </div>
          <div class="grid md:grid-cols-3">
            <article v-for="(item, index) in principles" :key="item.english" class="border-b border-[#343934] py-10 md:border-b-0 md:px-8 md:py-14 first:md:pl-0 last:md:pr-0 md:[&:not(:last-child)]:border-r">
              <div class="mb-12 flex items-center justify-between text-[10px] font-700 tracking-[0.2em] text-[#899184]"><span>0{{ index + 1 }}</span><span>{{ item.english }}</span></div>
              <h3 class="m-0 text-3xl font-650 tracking-[-0.04em]">{{ item.title }}<span class="ml-3 text-[#d9ff63]">.</span></h3><p class="mb-0 mt-5 text-sm leading-7 text-[#aeb5aa]">{{ item.description }}</p>
            </article>
          </div>
          <div class="relative mt-10 overflow-hidden rounded-3xl bg-[#d9ff63] px-7 py-12 text-[#151815] md:mt-16 md:px-14 md:py-16">
            <span class="pointer-events-none absolute -bottom-24 -right-5 select-none text-[240px] font-850 leading-none tracking-[-0.1em] text-[#151815]/6" aria-hidden="true">N</span>
            <p class="relative mb-5 text-[10px] font-750 tracking-[0.2em]">OPEN SOURCE / OPEN POSSIBILITIES</p>
            <div class="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between"><h2 class="m-0 max-w-[680px] text-4xl font-730 leading-[1.12] tracking-[-0.055em] md:text-6xl">代码仍在继续，<br />欢迎一起探索。</h2><a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="group flex w-fit shrink-0 items-center gap-4 rounded-full bg-[#151815] px-6 py-4 text-sm font-650 text-white no-underline">查看全部公开项目 <span class="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true">↗</span></a></div>
          </div>
        </div>
      </section>
    </main>

    <footer class="bg-[#151815] text-[#899184]">
      <div class="mx-auto flex max-w-[1440px] flex-col gap-5 border-t border-[#343934] px-6 py-8 text-[10px] font-600 tracking-[0.14em] md:flex-row md:items-center md:justify-between md:px-12">
        <span>© {{ year }} NULL.HK — ALL POSSIBILITIES OPEN.</span>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" class="text-[#aeb5aa] no-underline transition-colors hover:text-white">粤ICP备2026001077号</a><span>DATA FROM GITHUB REST API</span><a href="#" class="text-[#d9ff63] no-underline hover:underline">TOP ↑</a></div>
      </div>
    </footer>

    <Teleport to="body">
      <Transition name="dialog">
        <div v-if="selectedRepository" class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0b0d0b]/75 p-4 backdrop-blur-sm md:p-8" role="presentation" @click.self="closeRepository">
          <section class="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-[760px] overflow-y-auto rounded-3xl bg-[#f4f5ef] shadow-2xl md:max-h-[calc(100vh-4rem)]" role="dialog" aria-modal="true" :aria-labelledby="`repository-${selectedRepository.name}`">
            <div class="relative h-44 overflow-hidden p-7 md:h-52 md:p-10" :style="{ backgroundColor: languageColor(selectedRepository.language) }">
              <p class="m-0 font-mono text-[10px] font-750 tracking-[0.18em]">PUBLIC REPOSITORY / {{ selectedRepository.language || 'UNLABELED' }}</p>
              <span class="absolute -bottom-10 right-6 font-mono text-[150px] font-850 leading-none tracking-[-0.1em] text-[#151815]/12" aria-hidden="true">{{ repositoryInitials(selectedRepository.name) }}</span>
              <button ref="closeButton" type="button" class="absolute right-5 top-5 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-[#151815] text-xl text-white transition-transform hover:rotate-90" aria-label="关闭仓库详情" @click="closeRepository">×</button>
            </div>
            <div class="p-7 md:p-10">
              <div class="flex flex-wrap items-center gap-2 text-[10px] font-700 tracking-[0.14em] text-[#789500]"><span>GITHUB / OPEN-NULL-HK</span><span v-if="selectedRepository.archived" class="rounded-full bg-[#e0e2db] px-2 py-1 text-[#687063]">已归档</span><span v-if="selectedRepository.fork" class="rounded-full bg-[#e0e2db] px-2 py-1 text-[#687063]">FORK</span></div>
              <h2 :id="`repository-${selectedRepository.name}`" class="m-0 mt-4 break-words font-mono text-4xl font-750 tracking-[-0.055em] md:text-5xl">{{ selectedRepository.name }}</h2>
              <p class="mb-0 mt-6 text-base leading-8 text-[#4f574b]">{{ selectedRepository.description || '暂未提供项目简介。' }}</p>
              <div class="mt-7 grid grid-cols-3 gap-3 border-y border-[#151815]/12 py-6 text-center"><div><p class="m-0 text-2xl font-700">★ {{ selectedRepository.stargazers_count }}</p><p class="mb-0 mt-1 text-[9px] tracking-[0.14em] text-[#737b6e]">STARS</p></div><div><p class="m-0 text-2xl font-700">⑂ {{ selectedRepository.forks_count }}</p><p class="mb-0 mt-1 text-[9px] tracking-[0.14em] text-[#737b6e]">FORKS</p></div><div><p class="m-0 text-2xl font-700">{{ selectedRepository.open_issues_count }}</p><p class="mb-0 mt-1 text-[9px] tracking-[0.14em] text-[#737b6e]">OPEN ISSUES</p></div></div>
              <dl class="mb-0 mt-7 grid grid-cols-2 gap-x-5 gap-y-5 text-sm md:grid-cols-3">
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">主要语言</dt><dd class="m-0 mt-1.5 font-600">{{ selectedRepository.language || '未标注' }}</dd></div>
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">默认分支</dt><dd class="m-0 mt-1.5 font-mono font-600">{{ selectedRepository.default_branch }}</dd></div>
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">许可证</dt><dd class="m-0 mt-1.5 font-600">{{ selectedRepository.license || '未声明' }}</dd></div>
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">创建时间</dt><dd class="m-0 mt-1.5 font-600">{{ formatDate(selectedRepository.created_at) }}</dd></div>
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">最近推送</dt><dd class="m-0 mt-1.5 font-600">{{ formatDate(selectedRepository.pushed_at) }}</dd></div>
                <div><dt class="text-[10px] tracking-[0.12em] text-[#858c80]">数据更新</dt><dd class="m-0 mt-1.5 font-600">{{ formatDate(selectedRepository.updated_at) }}</dd></div>
              </dl>
              <div v-if="selectedRepository.topics.length" class="mt-7 flex flex-wrap gap-2"><span v-for="topic in selectedRepository.topics" :key="topic" class="rounded-full border border-[#151815]/15 px-3 py-1.5 text-[10px] font-650">#{{ topic }}</span></div>
              <div class="mt-9 flex flex-wrap gap-3"><a :href="selectedRepository.html_url" target="_blank" rel="noopener noreferrer" class="rounded-full bg-[#151815] px-6 py-3.5 text-sm font-650 text-white no-underline">访问 GitHub ↗</a><a v-if="selectedRepository.homepage" :href="selectedRepository.homepage" target="_blank" rel="noopener noreferrer" class="rounded-full border border-[#151815]/20 px-6 py-3.5 text-sm font-650 text-[#151815] no-underline">打开项目主页 ↗</a></div>
            </div>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
