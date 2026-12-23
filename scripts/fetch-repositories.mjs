import { mkdir, readFile, writeFile } from 'node:fs/promises'

const owner = 'open-null-hk'
const outputUrl = new URL('../src/generated/repositories.json', import.meta.url)
const source = `https://api.github.com/users/${owner}/repos`

async function fetchRepositories() {
  const repositories = []
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'null-portal-build',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  for (let page = 1; ; page += 1) {
    const url = new URL(source)
    url.searchParams.set('type', 'owner')
    url.searchParams.set('sort', 'updated')
    url.searchParams.set('per_page', '100')
    url.searchParams.set('page', String(page))

    const response = await fetch(url, { headers })
    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status} ${response.statusText}`)
    }

    const items = await response.json()
    repositories.push(...items)
    if (items.length < 100) break
  }

  return repositories
    .filter((repository) => !repository.private)
    .map((repository) => ({
      name: repository.name,
      description: repository.description,
      html_url: repository.html_url,
      homepage: repository.homepage,
      language: repository.language,
      topics: repository.topics ?? [],
      stargazers_count: repository.stargazers_count,
      forks_count: repository.forks_count,
      open_issues_count: repository.open_issues_count,
      fork: repository.fork,
      archived: repository.archived,
      default_branch: repository.default_branch,
      license: repository.license?.spdx_id ?? null,
      created_at: repository.created_at,
      updated_at: repository.updated_at,
      pushed_at: repository.pushed_at,
    }))
}

async function writeData(data) {
  await mkdir(new URL('../src/generated/', import.meta.url), { recursive: true })
  await writeFile(outputUrl, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
}

try {
  const repositories = await fetchRepositories()
  await writeData({
    source,
    fetchedAt: new Date().toISOString(),
    status: 'ok',
    repositories,
  })
  console.log(`Fetched ${repositories.length} public repositories from GitHub`)
} catch (error) {
  console.warn(`Unable to refresh GitHub repositories: ${error.message}`)

  try {
    const cached = JSON.parse(await readFile(outputUrl, 'utf8'))
    if (!Array.isArray(cached.repositories)) throw new Error('Invalid cached data')
    console.warn(`Using cached data containing ${cached.repositories.length} repositories`)
  } catch {
    await writeData({
      source,
      fetchedAt: null,
      status: 'unavailable',
      repositories: [],
    })
    console.warn('No cached data available; building with the empty state')
  }
}
