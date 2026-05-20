// ============================================================
// HECHO METRICS — Google Drive Integration
// Crea carpetas por cliente/proyecto automáticamente
// ============================================================

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const ROOT_FOLDER_ID = process.env.GDRIVE_ROOT_FOLDER_ID!

async function getAccessToken(): Promise<string> {
  const { GoogleAuth } = await import('google-auth-library')
  const auth = new GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON!),
    scopes: ['https://www.googleapis.com/auth/drive'],
  })
  const client = await auth.getClient()
  const token = await client.getAccessToken()
  return token.token!
}

async function driveRequest(path: string, options: RequestInit = {}) {
  const token = await getAccessToken()
  const res = await fetch(`${DRIVE_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) throw new Error(`Drive API error: ${res.status} ${await res.text()}`)
  return res.json()
}

async function createFolder(name: string, parentId: string): Promise<{ id: string; url: string }> {
  const data = await driveRequest('/files', {
    method: 'POST',
    body: JSON.stringify({
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  })

  // Hacer la carpeta visible con el enlace
  await driveRequest(`/files/${data.id}/permissions`, {
    method: 'POST',
    body: JSON.stringify({ role: 'reader', type: 'anyone' }),
  })

  return {
    id: data.id,
    url: `https://drive.google.com/drive/folders/${data.id}`,
  }
}

export async function createClientFolder(clientName: string): Promise<{ id: string; url: string }> {
  return createFolder(`[CLIENTE] ${clientName}`, ROOT_FOLDER_ID)
}

export async function createProjectFolder(
  projectName: string,
  clientFolderId: string
): Promise<{ id: string; url: string }> {
  const folder = await createFolder(`[PROYECTO] ${projectName}`, clientFolderId)

  // Crear subcarpetas estándar
  const subfolders = ['01_Briefing', '02_Diseño', '03_Desarrollo', '04_Assets_Cliente', '05_Entregables']
  await Promise.all(subfolders.map(name => createFolder(name, folder.id)))

  return folder
}
