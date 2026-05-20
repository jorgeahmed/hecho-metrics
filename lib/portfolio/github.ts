export interface GitHubProfile {
  login:        string
  name:         string | null
  bio:          string | null
  avatar_url:   string
  location:     string | null
  html_url:     string
  blog:         string | null
  public_repos: number
  followers:    number
  following:    number
}

export interface GitHubRepo {
  name:              string
  description:       string | null
  html_url:          string
  language:          string | null
  stargazers_count:  number
  forks_count:       number
  topics:            string[]
  homepage:          string | null
  updated_at:        string
  fork:              boolean
}

export interface GitHubData {
  profile:    GitHubProfile
  repos:      GitHubRepo[]
  languages:  Record<string, number>   // language → repo count
  top_skills: string[]
  synced_at:  string
}

// OAuth autenticado — accede a repos privados, contribuciones, orgs
export async function importFromGitHubOAuth(accessToken: string, username: string): Promise<GitHubData & {
  private_repos: number
  total_stars:   number
  orgs:          { login: string; avatar_url: string }[]
  contributions: number
}> {
  const headers = {
    'Authorization': `Bearer ${accessToken}`,
    'Accept':        'application/vnd.github.v3+json',
    'User-Agent':    'EchoMetrics/1.0',
  }

  const [profileRes, reposRes, orgsRes, eventsRes] = await Promise.all([
    fetch('https://api.github.com/user', { headers }),
    fetch(`https://api.github.com/user/repos?sort=stars&per_page=30&type=all`, { headers }),
    fetch('https://api.github.com/user/orgs?per_page=10', { headers }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`, { headers }),
  ])

  if (!profileRes.ok) throw new Error('GITHUB_ERROR')

  const profile: GitHubProfile = await profileRes.json()
  const allRepos: GitHubRepo[]  = reposRes.ok ? await reposRes.json() : []
  const orgs: { login: string; avatar_url: string }[] = orgsRes.ok ? await orgsRes.json() : []
  const events: { type: string }[] = eventsRes.ok ? await eventsRes.json() : []

  const repos = allRepos.filter(r => !r.fork).slice(0, 12)
  const privateRepos = allRepos.filter(r => (r as GitHubRepo & { private?: boolean }).private).length
  const totalStars = allRepos.reduce((s, r) => s + r.stargazers_count, 0)
  const contributions = events.filter(e => e.type === 'PushEvent').length

  const languages: Record<string, number> = {}
  const topicSet = new Set<string>()
  for (const repo of repos) {
    if (repo.language) languages[repo.language] = (languages[repo.language] ?? 0) + 1
    for (const topic of repo.topics ?? []) topicSet.add(topic)
  }

  const top_skills = [
    ...Object.entries(languages).sort(([,a],[,b]) => b - a).map(([lang]) => lang).slice(0, 6),
    ...Array.from(topicSet).slice(0, 5),
  ]

  return {
    profile, repos, languages, top_skills,
    private_repos: privateRepos,
    total_stars:   totalStars,
    orgs,
    contributions,
    synced_at: new Date().toISOString(),
  }
}

export async function importFromGitHub(username: string): Promise<GitHubData> {
  const headers: Record<string, string> = {
    'Accept':     'application/vnd.github.v3+json',
    'User-Agent': 'EchoMetrics/1.0',
  }
  const token = process.env.GITHUB_TOKEN
  if (token) headers['Authorization'] = `Bearer ${token}`

  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=stars&per_page=10&type=public`, { headers }),
  ])

  if (profileRes.status === 404) throw new Error('GITHUB_NOT_FOUND')
  if (profileRes.status === 403) throw new Error('GITHUB_RATE_LIMIT')
  if (!profileRes.ok)            throw new Error('GITHUB_ERROR')

  const profile: GitHubProfile = await profileRes.json()
  const allRepos: GitHubRepo[]  = reposRes.ok ? await reposRes.json() : []
  const repos = allRepos.filter(r => !r.fork).slice(0, 8)

  // Agregar lenguajes de los repos
  const languages: Record<string, number> = {}
  const topicSet = new Set<string>()
  for (const repo of repos) {
    if (repo.language) languages[repo.language] = (languages[repo.language] ?? 0) + 1
    for (const topic of repo.topics ?? []) topicSet.add(topic)
  }

  const top_skills = [
    ...Object.entries(languages).sort(([,a],[,b]) => b - a).map(([lang]) => lang).slice(0, 5),
    ...Array.from(topicSet).slice(0, 5),
  ]

  return { profile, repos, languages, top_skills, synced_at: new Date().toISOString() }
}
