// Local auth system using localStorage — MVP demo
// Simulates real account management with signup/login/profiles

export interface UserProfile {
  id: string
  email: string
  passwordHash: string // Simple hash for demo
  role: 'pupil' | 'parent'
  displayName: string
  gradeLevel?: string
  linkedPupils?: string[] // Parent only: array of pupil IDs
  linkedParent?: string   // Pupil only: parent ID
  createdAt: string
}

export interface ExerciseRecord {
  id: string
  pupilId: string
  subject: string
  level: string
  imageDataUrl: string // Store the image preview
  transcription: string
  items: any[]
  explanationAr: string
  similarExercise: string
  overallScore: number
  createdAt: string
}

const USERS_KEY = 'fahimni_users'
const SESSION_KEY = 'fahimni_session'
const EXERCISES_KEY = 'fahimni_exercises'

// Simple hash for demo (NOT secure — use bcrypt in production)
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36)
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

// ─── Users CRUD ───

function getUsers(): UserProfile[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  } catch { return [] }
}

function saveUsers(users: UserProfile[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function findUserByEmail(email: string): UserProfile | undefined {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase())
}

// ─── Auth Functions ───

export function signup(
  email: string,
  password: string,
  role: 'pupil' | 'parent',
  displayName: string,
  gradeLevel?: string
): { success: boolean; error?: string; user?: UserProfile } {
  const existing = findUserByEmail(email)
  if (existing) {
    return { success: false, error: 'هذا البريد الإلكتروني مسجل بالفعل' }
  }

  if (password.length < 4) {
    return { success: false, error: 'كلمة المرور يجب أن تكون 4 أحرف على الأقل' }
  }

  const user: UserProfile = {
    id: generateId(),
    email: email.toLowerCase().trim(),
    passwordHash: simpleHash(password),
    role,
    displayName: displayName.trim(),
    gradeLevel: gradeLevel || undefined,
    linkedPupils: role === 'parent' ? [] : undefined,
    createdAt: new Date().toISOString(),
  }

  const users = getUsers()
  users.push(user)
  saveUsers(users)

  // Auto-login
  setSession(user)

  return { success: true, user }
}

export function login(
  email: string,
  password: string
): { success: boolean; error?: string; user?: UserProfile } {
  const user = findUserByEmail(email)
  if (!user) {
    return { success: false, error: 'البريد الإلكتروني غير مسجل' }
  }

  if (user.passwordHash !== simpleHash(password)) {
    return { success: false, error: 'كلمة المرور غير صحيحة' }
  }

  setSession(user)
  return { success: true, user }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

// ─── Session ───

function setSession(user: UserProfile) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, email: user.email }))
}

export function getCurrentUser(): UserProfile | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (!session?.userId) return null
    const users = getUsers()
    return users.find(u => u.id === session.userId) || null
  } catch { return null }
}

// ─── Profile Updates ───

export function updateProfile(userId: string, updates: Partial<Pick<UserProfile, 'displayName' | 'gradeLevel'>>) {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === userId)
  if (idx === -1) return
  users[idx] = { ...users[idx], ...updates }
  saveUsers(users)
}

// ─── Parent ↔ Pupil Linking ───

export function linkPupilToParent(parentId: string, pupilEmail: string): { success: boolean; error?: string } {
  const users = getUsers()
  const parent = users.find(u => u.id === parentId && u.role === 'parent')
  const pupil = users.find(u => u.email === pupilEmail.toLowerCase().trim() && u.role === 'pupil')

  if (!parent) return { success: false, error: 'حساب الولي غير موجود' }
  if (!pupil) return { success: false, error: 'لا يوجد تلميذ بهذا البريد الإلكتروني' }
  if (parent.linkedPupils?.includes(pupil.id)) return { success: false, error: 'التلميذ مرتبط بالفعل' }

  parent.linkedPupils = [...(parent.linkedPupils || []), pupil.id]
  pupil.linkedParent = parentId

  saveUsers(users)
  return { success: true }
}

export function getLinkedPupils(parentId: string): UserProfile[] {
  const users = getUsers()
  const parent = users.find(u => u.id === parentId)
  if (!parent?.linkedPupils) return []
  return users.filter(u => parent.linkedPupils!.includes(u.id))
}

// ─── Exercises CRUD ───

function getAllExercises(): ExerciseRecord[] {
  try {
    return JSON.parse(localStorage.getItem(EXERCISES_KEY) || '[]')
  } catch { return [] }
}

function saveAllExercises(exercises: ExerciseRecord[]) {
  localStorage.setItem(EXERCISES_KEY, JSON.stringify(exercises))
}

export function saveExercise(exercise: Omit<ExerciseRecord, 'id' | 'createdAt'>): ExerciseRecord {
  const record: ExerciseRecord = {
    ...exercise,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  const exercises = getAllExercises()
  exercises.unshift(record) // newest first
  // Keep last 100
  saveAllExercises(exercises.slice(0, 100))
  return record
}

export function getExercisesForPupil(pupilId: string): ExerciseRecord[] {
  return getAllExercises().filter(e => e.pupilId === pupilId)
}

export function getExerciseById(id: string): ExerciseRecord | undefined {
  return getAllExercises().find(e => e.id === id)
}

// ─── Mistakes Analysis ───

export interface MistakeSummary {
  type: string
  count: number
  subject: string
}

export function getRecurringMistakes(pupilId: string): MistakeSummary[] {
  const exercises = getExercisesForPupil(pupilId)
  const mistakeMap = new Map<string, MistakeSummary>()

  for (const ex of exercises) {
    for (const item of ex.items || []) {
      if (!item.is_correct && item.mistake_type) {
        const key = `${item.mistake_type}_${ex.subject}`
        const existing = mistakeMap.get(key)
        if (existing) {
          existing.count++
        } else {
          mistakeMap.set(key, { type: item.mistake_type, count: 1, subject: ex.subject })
        }
      }
    }
  }

  return Array.from(mistakeMap.values()).sort((a, b) => b.count - a.count)
}

export function getPupilStats(pupilId: string) {
  const exercises = getExercisesForPupil(pupilId)
  const totalExercises = exercises.length
  const avgScore = totalExercises > 0
    ? exercises.reduce((sum, e) => sum + (e.overallScore || 0), 0) / totalExercises
    : 0

  return {
    totalExercises,
    avgScore: Math.round(avgScore * 100),
    recentExercises: exercises.slice(0, 5),
    recurringMistakes: getRecurringMistakes(pupilId),
  }
}
