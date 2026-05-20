export interface GitLabProfile {
  id:         number
  username:   string
  name:       string
  bio:        string | null
  avatar_url: string
  location:   string | null
  web_url:    string
  website_url: string | null
}

export interface GitLabProject {
  id:                  number
  name:                string
  description:         string | null
  web_url:             string
  http_url_to_repo:    string
  star_count:          number
  forks_count:         number
  last_activity_at:    string
  topics:              string[]
  visibility:          string
}

export interface GitLabData {
  profile:    GitLabProfile
  projects:   GitLabProject[]
  top_skills: string[]
  synced_at:  string
}

// OAuth autenticado — proyectos privados + estadísticas completas
export async function importFromGitLabOAuth(accessToken: string, username: string): Promise<GitLabData & {
  private_projects: number
  total_stars:      number
}> {
  const headers = {
    'Authorization': `Bearer ${accessToken}`,
    'User-Agent':    'EchoMetrics/1.0',
  }

  const [profileRes, projectsRes] = await Promise.all([
    fetch('https://gitlab.com/api/v4/user', { headers }),
    fetch('https://gitlab.com/api/v4/projects?membership=true&order_by=star_count&sort=desc&per_page=20', { headers }),
  ])

  if (!profileRes.ok) throw new Error('GITLAB_ERROR')

  const profile: GitLabProfile = await profileRes.json()
  const allProjects: (GitLabProject & { visibility: string })[] = projectsRes.ok ? await projectsRes.json() : []

  const privateProjects = allProjects.filter(p => p.visibility === 'private').length
  const totalStars      = allProjects.reduce((s, p) => s + p.star_count, 0)
  const projects        = allProjects.slice(0, 12)

  // Topics de todos los proyectos
  const topicSet = new Set<string>()
  for (const p of projects) for (const t of (p.topics ?? [])) topicSet.add(t)
  const top_skills = Array.from(topicSet).slice(0, 10)

  return {
    profile, projects, top_skills,
    private_projects: privateProjects,
    total_stars:      totalStars,
    synced_at: new Date().toISOString(),
  }
}

export async function importFromGitLab(username: string): Promise<GitLabData> {
  const headers: Record<string, string> = { 'User-Agent': 'EchoMetrics/1.0' }
  const token = process.env.GITLAB_TOKEN
  if (token) headers['PRIVATE-TOKEN'] = token

  // Buscar usuario
  const searchRes = await fetch(
    `https://gitlab.com/api/v4/users?username=${encodeURIComponent(username)}`,
    { headers },
  )
  if (!searchRes.ok) throw new Error('GITLAB_ERROR')
  const users: GitLabProfile[] = await searchRes.json()
  if (!users.length) throw new Error('GITLAB_NOT_FOUND')
  const profile = users[0]

  // Proyectos públicos del usuario
  const projRes = await fetch(
    `https://gitlab.com/api/v4/users/${profile.id}/projects?order_by=star_count&sort=desc&per_page=8&visibility=public`,
    { headers },
  )
  const projects: GitLabProject[] = projRes.ok ? await projRes.json() : []

  const topicSet = new Set<string>()
  for (const p of projects) for (const t of p.topics ?? []) topicSet.add(t)
  const top_skills = Array.from(topicSet).slice(0, 10)

  return { profile, projects, top_skills, synced_at: new Date().toISOString() }
}
