import { mkdir, readFile, writeFile } from 'node:fs/promises'

const outputUrl = new URL('../src/generated/contributions.json', import.meta.url)
const query = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        startedAt
        endedAt
        contributionCalendar {
          totalContributions
          weeks {
            firstDay
            contributionDays {
              date
              contributionCount
              contributionLevel
              weekday
            }
          }
        }
      }
    }
  }
`

async function fetchContributions() {
  const token = process.env.CONTRIBUTIONS_TOKEN || process.env.GITHUB_TOKEN
  if (!token) throw new Error('CONTRIBUTIONS_TOKEN or GITHUB_TOKEN is not configured')

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'null-portal-build',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ query, variables: { login: 'open-null-hk' } }),
  })

  if (!response.ok) {
    throw new Error(`GitHub GraphQL returned ${response.status} ${response.statusText}`)
  }

  const result = await response.json()
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join('; '))

  const collection = result.data?.user?.contributionsCollection
  if (!collection) throw new Error('No contributions collection was returned')

  return collection
}

async function writeData(data) {
  await mkdir(new URL('../src/generated/', import.meta.url), { recursive: true })
  await writeFile(outputUrl, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
}

try {
  const collection = await fetchContributions()
  await writeData({
    source: 'https://api.github.com/graphql',
    fetchedAt: new Date().toISOString(),
    status: 'ok',
    startedAt: collection.startedAt,
    endedAt: collection.endedAt,
    totalContributions: collection.contributionCalendar.totalContributions,
    weeks: collection.contributionCalendar.weeks.map((week) => ({
      firstDay: week.firstDay,
      days: week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: day.contributionLevel,
        weekday: day.weekday,
      })),
    })),
  })
  console.log(`Fetched ${collection.contributionCalendar.totalContributions} contributions across ${collection.contributionCalendar.weeks.length} weeks`)
} catch (error) {
  console.warn(`Unable to refresh GitHub contributions: ${error.message}`)

  try {
    const cached = JSON.parse(await readFile(outputUrl, 'utf8'))
    if (!Array.isArray(cached.weeks)) throw new Error('Invalid cached data')
    console.warn('Using cached annual contributions')
  } catch {
    await writeData({
      source: 'https://api.github.com/graphql',
      fetchedAt: null,
      status: 'unavailable',
      startedAt: null,
      endedAt: null,
      totalContributions: null,
      weeks: [],
    })
    console.warn('No cached contributions available; building with the unavailable state')
  }
}
