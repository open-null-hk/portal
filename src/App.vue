<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { notes, principles, projects } from './content'

const year = new Date().getFullYear()
const categories = ['全部', ...new Set(projects.map((project) => project.category))]
const activeCategory = ref('全部')
const selectedProject = ref(null)
const activeNote = ref(null)
const menuOpen = ref(false)
const closeButton = ref(null)
let projectTrigger

const filteredProjects = computed(() =>
  activeCategory.value === '全部'
    ? projects
    : projects.filter((project) => project.category === activeCategory.value),
)

function openProject(project, event) {
  projectTrigger = event.currentTarget
  selectedProject.value = project
}

function closeProject() {
  selectedProject.value = null
  nextTick(() => projectTrigger?.focus())
}

function onKeydown(event) {
  if (event.key !== 'Escape') return
  if (selectedProject.value) closeProject()
  menuOpen.value = false
}

watch(selectedProject, (project) => {
  document.body.style.overflow = project ? 'hidden' : ''
  if (project) nextTick(() => closeButton.value?.focus())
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
          <a href="#projects" class="text-inherit no-underline transition-opacity hover:opacity-45">精选企划</a>
          <a href="#notes" class="text-inherit no-underline transition-opacity hover:opacity-45">随笔</a>
          <a href="#about" class="text-inherit no-underline transition-opacity hover:opacity-45">关于</a>
          <a
            href="https://github.com/open-null-hk"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-2 rounded-full bg-[#151815] px-5 py-2.5 text-white no-underline transition-transform hover:-translate-y-0.5"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <button
          type="button"
          class="relative z-50 grid h-11 w-11 place-items-center border-0 bg-transparent p-0 text-inherit md:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-navigation"
          aria-label="切换导航菜单"
          @click="menuOpen = !menuOpen"
        >
          <span class="relative block h-4 w-6">
            <span class="absolute left-0 top-0 h-[2px] w-6 bg-current transition-transform" :class="{ 'translate-y-[7px] rotate-45': menuOpen }"></span>
            <span class="absolute bottom-0 left-0 h-[2px] w-6 bg-current transition-transform" :class="{ '-translate-y-[7px] -rotate-45': menuOpen }"></span>
          </span>
        </button>
      </div>
      <Transition name="menu">
        <nav v-if="menuOpen" id="mobile-navigation" class="absolute inset-x-0 top-full border-b border-[#151815]/10 bg-[#f4f5ef] px-6 py-6 shadow-xl md:hidden" aria-label="移动端导航">
          <a href="#projects" class="block border-b border-[#151815]/10 py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">精选企划</a>
          <a href="#notes" class="block border-b border-[#151815]/10 py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">随笔</a>
          <a href="#about" class="block py-4 text-xl font-650 no-underline text-inherit" @click="menuOpen = false">关于</a>
        </nav>
      </Transition>
    </header>

    <main>
      <section class="relative mx-auto max-w-[1440px] px-6 pb-20 pt-36 md:px-12 md:pb-28 md:pt-48 lg:min-h-[820px]">
        <div class="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#d9ff63] opacity-45 blur-3xl"></div>
        <div class="relative grid items-center gap-16 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <p class="hero-enter mb-8 flex items-center gap-3 text-xs font-700 tracking-[0.22em] text-[#5f645b]">
              <span class="h-2 w-2 animate-pulse rounded-full bg-[#789e00] shadow-[0_0_0_5px_rgba(120,158,0,0.12)]"></span>
              INDEPENDENT DIGITAL PORTAL — {{ year }}
            </p>
            <h1 class="hero-enter hero-delay-1 m-0 text-[clamp(3.6rem,8vw,7.7rem)] font-750 leading-[1.02] tracking-[-0.075em]">
              为想法，<br />
              <span class="relative inline-block">
                打开入口。
                <span class="absolute bottom-[0.08em] left-0 -z-10 h-[0.22em] w-full bg-[#c9f44f]"></span>
              </span>
            </h1>
            <p class="hero-enter hero-delay-2 mb-0 mt-8 max-w-[540px] text-base leading-8 text-[#61675d] md:mt-10 md:text-lg">
              这里是 NULL 的数字门户。收集灵感、实验与创造，<br class="hidden md:block" />
              也为每一个新的可能保留入口。
            </p>
            <div class="hero-enter hero-delay-3 mt-10 flex flex-wrap items-center gap-6 md:mt-12">
              <a
                href="#projects"
                class="group flex items-center gap-5 rounded-full bg-[#151815] px-7 py-4 text-sm font-650 text-white no-underline shadow-[0_12px_30px_rgba(21,24,21,0.16)] transition-transform hover:-translate-y-1"
              >
                开始探索
                <span class="grid h-7 w-7 place-items-center rounded-full bg-[#d9ff63] text-[#151815] transition-transform group-hover:translate-y-0.5" aria-hidden="true">↓</span>
              </a>
              <span class="text-[10px] font-700 tracking-[0.18em] text-[#7a8075]">DESIGN · CODE · CULTURE</span>
            </div>
          </div>

          <div class="hero-enter hero-delay-2 relative mx-auto aspect-square w-full max-w-[430px]" aria-hidden="true">
            <div class="absolute inset-0 animate-[spin_45s_linear_infinite] rounded-full border border-[#c9cdc3]">
              <span class="absolute left-1/2 top-[-5px] h-2.5 w-2.5 rounded-full bg-[#151815]"></span>
            </div>
            <div class="absolute inset-7 rounded-full border border-dashed border-[#b4baae]"></div>
            <div class="absolute inset-14 flex animate-[float_7s_ease-in-out_infinite] flex-col justify-between rounded-full bg-[#151815] p-11 text-white shadow-[0_30px_80px_rgba(21,24,21,0.22)] md:inset-16 md:p-12">
              <div class="flex items-center justify-between text-[10px] font-700 tracking-[0.18em] text-[#b7bdb2]">
                <span>N / 01</span><span class="h-2 w-2 rounded-full bg-[#d9ff63]"></span>
              </div>
              <div>
                <p class="mb-2 text-[10px] font-700 tracking-[0.28em] text-[#b7bdb2]">WELCOME TO</p>
                <p class="m-0 text-6xl font-800 tracking-[-0.08em] md:text-7xl">NULL<span class="text-[#d9ff63]">.</span></p>
              </div>
              <div class="flex justify-between text-[8px] tracking-[0.12em] text-[#8f978b]">
                <span>22.3193° N</span><span>114.1694° E</span>
              </div>
            </div>
            <div class="absolute -right-2 top-12 rotate-8 rounded-xl border border-[#151815] bg-[#d9ff63] px-4 py-3 text-[10px] font-800 leading-4 tracking-[0.12em] shadow-[5px_5px_0_#151815]">
              IDEAS<br />IN PROGRESS
            </div>
            <span class="absolute bottom-8 left-0 rounded-full border border-[#151815]/15 bg-[#f4f5ef] px-4 py-2 text-[9px] font-700 tracking-[0.18em]">EST. 2026 / HK</span>
          </div>
        </div>
      </section>

      <div class="overflow-hidden border-y border-[#151815] bg-[#d9ff63] py-4" aria-hidden="true">
        <div class="marquee flex w-max items-center gap-8 whitespace-nowrap text-xs font-800 tracking-[0.18em]">
          <span v-for="index in 2" :key="index" class="flex items-center gap-8">
            DESIGN FOR CLARITY <i class="not-italic">✳</i> CODE FOR POSSIBILITY <i class="not-italic">✳</i> STAY CURIOUS <i class="not-italic">✳</i> MAKE SOMETHING MEANINGFUL <i class="not-italic">✳</i> DESIGN FOR CLARITY <i class="not-italic">✳</i> CODE FOR POSSIBILITY <i class="not-italic">✳</i> STAY CURIOUS <i class="not-italic">✳</i> MAKE SOMETHING MEANINGFUL <i class="not-italic">✳</i>
          </span>
        </div>
      </div>

      <section id="projects" class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
        <div class="mb-12 grid gap-8 md:mb-16 md:grid-cols-2 md:items-end">
          <div>
            <p class="mb-6 text-[10px] font-750 tracking-[0.24em] text-[#6e7568]">01 / SELECTED EXPLORATIONS</p>
            <h2 class="m-0 text-5xl font-720 tracking-[-0.06em] md:text-7xl">精选企划<span class="text-[#8aaf16]">.</span></h2>
          </div>
          <p class="m-0 max-w-[430px] text-sm leading-7 text-[#687063] md:justify-self-end">
            从生成艺术到城市观察，每个企划都是一次提出问题的方式。选择分类，或打开卡片了解背后的思考。
          </p>
        </div>

        <div class="mb-10 flex flex-wrap gap-2" role="group" aria-label="按企划类型筛选">
          <button
            v-for="category in categories"
            :key="category"
            type="button"
            class="cursor-pointer rounded-full border px-5 py-2.5 text-xs font-650 transition-all"
            :class="activeCategory === category
              ? 'border-[#151815] bg-[#151815] text-white'
              : 'border-[#c9cec4] bg-transparent text-[#5f665b] hover:border-[#151815]'"
            :aria-pressed="activeCategory === category"
            @click="activeCategory = category"
          >
            {{ category }}
            <span class="ml-2 opacity-50">{{ category === '全部' ? projects.length : projects.filter((project) => project.category === category).length }}</span>
          </button>
        </div>

        <TransitionGroup name="project-list" tag="div" class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="project in filteredProjects" :key="project.id" class="min-w-0">
            <button
              type="button"
              class="group block w-full cursor-pointer overflow-hidden rounded-2xl border-0 p-0 text-left shadow-[0_8px_30px_rgba(21,24,21,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_45px_rgba(21,24,21,0.13)]"
              :aria-label="`查看企划：${project.title}`"
              @click="openProject(project, $event)"
            >
              <div class="relative aspect-[1.25] overflow-hidden p-6" :style="{ backgroundColor: project.color }">
                <div class="flex items-center justify-between text-[10px] font-750 tracking-[0.16em]">
                  <span>{{ project.english }}</span><span>{{ project.year }}</span>
                </div>
                <div class="absolute inset-0 grid place-items-center">
                  <div class="absolute h-[52%] w-[52%] rounded-full border border-[#151815]/25 transition-transform duration-500 group-hover:scale-125"></div>
                  <div class="absolute h-[34%] w-[34%] rotate-45 border border-[#151815]/40 transition-transform duration-500 group-hover:rotate-90"></div>
                  <span class="relative text-7xl font-800 tracking-[-0.08em]">{{ project.id }}</span>
                </div>
                <span class="absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-[#151815] text-lg text-white transition-transform group-hover:rotate-45" aria-hidden="true">↗</span>
              </div>
              <div class="bg-white p-6 md:p-7">
                <p class="mb-3 text-[10px] font-700 tracking-[0.16em] text-[#798071]">{{ project.category }}</p>
                <h3 class="m-0 text-2xl font-700 tracking-[-0.04em]">{{ project.title }}</h3>
                <p class="mb-0 mt-4 text-sm leading-6 text-[#687063]">{{ project.summary }}</p>
              </div>
            </button>
          </article>
        </TransitionGroup>
      </section>

      <section id="notes" class="border-y border-[#151815]/10 bg-[#ebece5]">
        <div class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
          <div class="grid gap-12 lg:grid-cols-[.7fr_1.3fr] lg:gap-24">
            <div>
              <p class="mb-6 text-[10px] font-750 tracking-[0.24em] text-[#6e7568]">02 / NOTES & PERSPECTIVES</p>
              <h2 class="m-0 text-5xl font-720 leading-[1.08] tracking-[-0.06em] md:text-7xl">一些思考，<br />一些回应。</h2>
              <p class="mb-0 mt-8 max-w-[360px] text-sm leading-7 text-[#687063]">关于设计、技术与数字生活的片段。不追逐热点，只记录值得反复咀嚼的问题。</p>
            </div>
            <div class="border-t border-[#151815]/20">
              <article v-for="(note, index) in notes" :key="note.title" class="border-b border-[#151815]/20">
                <button type="button" class="group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-start gap-4 border-0 bg-transparent px-0 py-7 text-left text-inherit md:gap-7" :aria-expanded="activeNote === index" @click="activeNote = activeNote === index ? null : index">
                  <span class="pt-1 text-[9px] font-700 tracking-[0.12em] text-[#737b6e]">{{ note.date }}</span>
                  <span>
                    <span class="mb-2 block text-[10px] font-700 tracking-[0.14em] text-[#789500]">{{ note.category }}</span>
                    <span class="block text-xl font-650 leading-7 tracking-[-0.025em] transition-transform group-hover:translate-x-1 md:text-2xl">{{ note.title }}</span>
                    <span class="mt-3 block text-sm leading-6 text-[#687063]">{{ note.summary }}</span>
                  </span>
                  <span class="grid h-9 w-9 place-items-center rounded-full border border-[#151815]/20 text-lg transition-transform" :class="{ 'rotate-45 bg-[#151815] text-white': activeNote === index }" aria-hidden="true">+</span>
                </button>
                <Transition name="note">
                  <div v-if="activeNote === index" class="overflow-hidden">
                    <div class="pb-8 pl-0 pr-2 md:pl-[104px] md:pr-14">
                      <p class="m-0 text-sm leading-8 text-[#4f574b]">{{ note.body }}</p>
                      <p class="mb-0 mt-5 text-[10px] font-700 tracking-[0.14em] text-[#7a8275]">READING TIME / {{ note.reading }}</p>
                    </div>
                  </div>
                </Transition>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="about" class="bg-[#151815] text-white">
        <div class="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28">
          <div class="grid gap-10 border-b border-[#343934] pb-16 md:grid-cols-2 md:pb-24">
            <div>
              <p class="mb-8 text-[10px] font-700 tracking-[0.24em] text-[#a8b89b]">03 / ABOUT NULL</p>
              <h2 class="m-0 text-5xl font-700 leading-[1.12] tracking-[-0.06em] md:text-7xl">不止于<br />一个入口。</h2>
            </div>
            <div class="flex flex-col justify-end">
              <p class="m-0 max-w-[470px] text-lg leading-9 text-[#d3d8cf]">NULL 代表留白的起点，也代表尚未定义的可能。</p>
              <p class="mb-0 mt-5 max-w-[470px] text-sm leading-8 text-[#9fa79b]">这个独立门户用于承载作品、实验与观点。它不关心如何制造更多噪声，而在意如何创造真正有价值的内容，让技术拥有温度，让设计回到清晰。</p>
            </div>
          </div>

          <div class="grid md:grid-cols-3">
            <article
              v-for="(item, index) in principles"
              :key="item.english"
              class="border-b border-[#343934] py-10 md:border-b-0 md:px-8 md:py-14 first:md:pl-0 last:md:pr-0 md:[&:not(:last-child)]:border-r"
            >
              <div class="mb-12 flex items-center justify-between text-[10px] font-700 tracking-[0.2em] text-[#899184]">
                <span>0{{ index + 1 }}</span><span>{{ item.english }}</span>
              </div>
              <h3 class="m-0 text-3xl font-650 tracking-[-0.04em]">{{ item.title }}<span class="ml-3 text-[#d9ff63]">.</span></h3>
              <p class="mb-0 mt-5 text-sm leading-7 text-[#aeb5aa]">{{ item.description }}</p>
            </article>
          </div>

          <div class="relative mt-10 overflow-hidden rounded-3xl bg-[#d9ff63] px-7 py-12 text-[#151815] md:mt-16 md:px-14 md:py-16">
            <span class="pointer-events-none absolute -bottom-24 -right-5 select-none text-[240px] font-850 leading-none tracking-[-0.1em] text-[#151815]/6" aria-hidden="true">N</span>
            <p class="relative mb-5 text-[10px] font-750 tracking-[0.2em]">OPEN SOURCE / OPEN POSSIBILITIES</p>
            <div class="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <h2 class="m-0 max-w-[650px] text-4xl font-730 leading-[1.12] tracking-[-0.055em] md:text-6xl">下一次创造，<br />从这里开始。</h2>
              <a href="https://github.com/open-null-hk" target="_blank" rel="noopener noreferrer" class="group flex w-fit shrink-0 items-center gap-4 rounded-full bg-[#151815] px-6 py-4 text-sm font-650 text-white no-underline">
                在 GitHub 上相遇 <span class="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="bg-[#151815] text-[#899184]">
      <div class="mx-auto flex max-w-[1440px] flex-col gap-5 border-t border-[#343934] px-6 py-8 text-[10px] font-600 tracking-[0.14em] md:flex-row md:items-center md:justify-between md:px-12">
        <span>© {{ year }} NULL.HK — ALL POSSIBILITIES OPEN.</span>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" class="text-[#aeb5aa] no-underline transition-colors hover:text-white">粤ICP备2026001077号</a>
          <span>BUILT WITH VUE 3 + UNOCSS</span>
          <a href="#" class="text-[#d9ff63] no-underline hover:underline">TOP ↑</a>
        </div>
      </div>
    </footer>

    <Teleport to="body">
      <Transition name="dialog">
        <div v-if="selectedProject" class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0b0d0b]/75 p-4 backdrop-blur-sm md:p-8" role="presentation" @click.self="closeProject">
          <section class="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-[760px] overflow-y-auto rounded-3xl bg-[#f4f5ef] shadow-2xl md:max-h-[calc(100vh-4rem)]" role="dialog" aria-modal="true" :aria-labelledby="`project-${selectedProject.id}`">
            <div class="relative h-48 overflow-hidden p-7 md:h-60 md:p-10" :style="{ backgroundColor: selectedProject.color }">
              <p class="m-0 text-[10px] font-750 tracking-[0.18em]">{{ selectedProject.english }} / {{ selectedProject.year }}</p>
              <span class="absolute -bottom-12 right-6 text-[170px] font-850 leading-none tracking-[-0.1em] text-[#151815]/12" aria-hidden="true">{{ selectedProject.id }}</span>
              <button ref="closeButton" type="button" class="absolute right-5 top-5 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-[#151815] text-xl text-white transition-transform hover:rotate-90" aria-label="关闭企划详情" @click="closeProject">×</button>
            </div>
            <div class="p-7 md:p-10">
              <p class="mb-3 text-[10px] font-700 tracking-[0.18em] text-[#789500]">{{ selectedProject.category }} / CONCEPT PROJECT</p>
              <h2 :id="`project-${selectedProject.id}`" class="m-0 text-4xl font-750 tracking-[-0.055em] md:text-5xl">{{ selectedProject.title }}</h2>
              <p class="mb-0 mt-6 text-base leading-8 text-[#4f574b]">{{ selectedProject.detail }}</p>
              <div class="mt-8 flex flex-wrap gap-2">
                <span v-for="tag in selectedProject.tags" :key="tag" class="rounded-full border border-[#151815]/15 px-3 py-1.5 text-[10px] font-650">{{ tag }}</span>
              </div>
              <div class="mt-9 border-t border-[#151815]/15 pt-7">
                <h3 class="m-0 text-xs font-750 tracking-[0.14em]">企划方向 / KEY DIRECTIONS</h3>
                <ul class="mb-0 mt-5 list-none space-y-3 p-0 text-sm leading-6 text-[#596153]">
                  <li v-for="highlight in selectedProject.highlights" :key="highlight" class="flex items-center gap-3">
                    <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8aaf16]"></span>{{ highlight }}
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
