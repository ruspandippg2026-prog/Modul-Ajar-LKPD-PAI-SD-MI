import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  ActiveMode,
  AttendanceStatus,
  ClassAttendanceState,
  GeneratedModuleContent,
  JenjangType,
  ModuleFormInput,
  PertemuanCount,
  QuizCertificateState,
  QuizScoreEntry,
  SavedModuleRecord,
  SemesterType,
  SignaturePlacementMap,
  StudentRosterItem,
  UserProfile,
  UserRole,
} from '../src/types/module.ts';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'app.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'teacher')),
    nip TEXT NOT NULL DEFAULT '',
    school_name TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    must_change_password INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    active_mode TEXT NOT NULL DEFAULT 'teacher',
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    jenjang TEXT NOT NULL,
    mapel TEXT NOT NULL,
    fase TEXT NOT NULL,
    kelas TEXT NOT NULL,
    semester TEXT NOT NULL,
    pertemuan_count INTEGER NOT NULL,
    school_name TEXT NOT NULL,
    teacher_name TEXT NOT NULL,
    input_json TEXT NOT NULL,
    content_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS class_attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    kelas TEXT NOT NULL,
    semester TEXT NOT NULL,
    mapel TEXT NOT NULL,
    tahun_pelajaran TEXT NOT NULL,
    roster_json TEXT NOT NULL,
    records_json TEXT NOT NULL,
    pertemuan_meta_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, kelas, semester, mapel),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS quiz_certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    kelas TEXT NOT NULL,
    semester TEXT NOT NULL,
    mapel TEXT NOT NULL,
    tahun_pelajaran TEXT NOT NULL,
    judul_quis TEXT NOT NULL DEFAULT '',
    tanggal_terbit TEXT NOT NULL DEFAULT '',
    nomor_awal TEXT NOT NULL DEFAULT '',
    entries_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, kelas, semester, mapel),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interactive_media_snapshots (
    sid TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    kelas TEXT NOT NULL,
    semester TEXT NOT NULL,
    mapel TEXT NOT NULL,
    ctx_json TEXT NOT NULL,
    state_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, kelas, semester, mapel),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

function ensureUserColumn(columnName: string, definitionSql: string): void {
  const columns = db.prepare(`PRAGMA table_info(users)`).all() as { name: string }[];
  if (!columns.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE users ADD COLUMN ${columnName} ${definitionSql}`);
  }
}

ensureUserColumn('teacher_signature', `TEXT NOT NULL DEFAULT ''`);
ensureUserColumn('headmaster_signature', `TEXT NOT NULL DEFAULT ''`);
ensureUserColumn('school_stamp', `TEXT NOT NULL DEFAULT ''`);
ensureUserColumn('signature_placements', `TEXT NOT NULL DEFAULT ''`);

export const DEFAULT_SIGNATURE_PLACEMENTS: SignaturePlacementMap = {
  headmasterSignature: { scale: 100, offsetX: 0, offsetY: 0 },
  schoolStamp: { scale: 100, offsetX: 0, offsetY: 0 },
  teacherSignature: { scale: 100, offsetX: 0, offsetY: 0 },
};

function parsePlacementsJson(raw: string | undefined): SignaturePlacementMap {
  if (!raw) {
    return {
      headmasterSignature: { ...DEFAULT_SIGNATURE_PLACEMENTS.headmasterSignature },
      schoolStamp: { ...DEFAULT_SIGNATURE_PLACEMENTS.schoolStamp },
      teacherSignature: { ...DEFAULT_SIGNATURE_PLACEMENTS.teacherSignature },
    };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SignaturePlacementMap>;
    return {
      headmasterSignature: {
        scale: Number(parsed.headmasterSignature?.scale) || 100,
        offsetX: Number(parsed.headmasterSignature?.offsetX) || 0,
        offsetY: Number(parsed.headmasterSignature?.offsetY) || 0,
      },
      schoolStamp: {
        scale: Number(parsed.schoolStamp?.scale) || 100,
        offsetX: Number(parsed.schoolStamp?.offsetX) || 0,
        offsetY: Number(parsed.schoolStamp?.offsetY) || 0,
      },
      teacherSignature: {
        scale: Number(parsed.teacherSignature?.scale) || 100,
        offsetX: Number(parsed.teacherSignature?.offsetX) || 0,
        offsetY: Number(parsed.teacherSignature?.offsetY) || 0,
      },
    };
  } catch {
    return {
      headmasterSignature: { ...DEFAULT_SIGNATURE_PLACEMENTS.headmasterSignature },
      schoolStamp: { ...DEFAULT_SIGNATURE_PLACEMENTS.schoolStamp },
      teacherSignature: { ...DEFAULT_SIGNATURE_PLACEMENTS.teacherSignature },
    };
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashToken(token: string): string {
  const secret = process.env.SESSION_SECRET || 'pai-modul-ajar-session-pepper';
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  nip: string;
  school_name: string;
  is_active: number;
  must_change_password: number;
  created_at: string;
  updated_at: string;
  module_count?: number;
  teacher_signature?: string;
  headmaster_signature?: string;
  school_stamp?: string;
  signature_placements?: string;
}

export function toUserProfile(row: UserRow, activeMode?: ActiveMode): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    nip: row.nip,
    schoolName: row.school_name,
    isActive: row.is_active === 1,
    mustChangePassword: row.must_change_password === 1,
    activeMode: activeMode ?? (row.role === 'admin' ? 'admin' : 'teacher'),
    createdAt: row.created_at,
    moduleCount: row.module_count,
    teacherSignature: row.teacher_signature || '',
    headmasterSignature: row.headmaster_signature || '',
    schoolStamp: row.school_stamp || '',
    signaturePlacements: parsePlacementsJson(row.signature_placements),
  };
}

export function hasAdminAccount(): boolean {
  const row = db.prepare(`SELECT id FROM users WHERE role = 'admin' LIMIT 1`).get() as { id: number } | undefined;
  return Boolean(row);
}

export function getAdminAccount(): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE role = 'admin' LIMIT 1`).get() as UserRow | undefined;
}

export function createInitialAdmin(params: {
  name: string;
  email: string;
  password: string;
  nip?: string;
  schoolName?: string;
}): UserRow {
  const now = new Date().toISOString();
  const normalizedEmail = params.email.trim().toLowerCase();
  const passwordHash = hashPassword(params.password);

  const insert = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, nip, school_name, is_active, must_change_password, created_at, updated_at)
    VALUES (?, ?, ?, 'admin', ?, ?, 1, 0, ?, ?)
  `);
  const info = insert.run(
    params.name.trim(),
    normalizedEmail,
    passwordHash,
    (params.nip || '').trim(),
    (params.schoolName || '').trim(),
    now,
    now,
  );
  return db.prepare(`SELECT * FROM users WHERE id = ?`).get(info.lastInsertRowid) as UserRow;
}

export function ensureEnvAdminUser(email: string, password: string): UserRow {
  const existing = getAdminAccount();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);
  if (existing) {
    db.prepare(`UPDATE users SET password_hash = ?, is_active = 1, updated_at = ? WHERE id = ?`).run(
      passwordHash,
      now,
      existing.id,
    );
    return db.prepare(`SELECT * FROM users WHERE id = ?`).get(existing.id) as UserRow;
  }
  return createInitialAdmin({
    name: 'Yahya, S.Pd.I',
    email,
    password,
  });
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db
    .prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1`)
    .get(email.trim()) as UserRow | undefined;
}

export function findUserById(id: number): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`).get(id) as UserRow | undefined;
}

export function createSession(userId: number, activeMode: ActiveMode): string {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  db.prepare(`
    INSERT INTO sessions (token_hash, user_id, active_mode, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(tokenHash, userId, activeMode, now.toISOString(), expires.toISOString());

  return token;
}

export function getSessionUser(token: string): { user: UserRow; activeMode: ActiveMode } | null {
  const tokenHash = hashToken(token);
  const row = db
    .prepare(`SELECT user_id, active_mode, expires_at FROM sessions WHERE token_hash = ? LIMIT 1`)
    .get(tokenHash) as { user_id: number; active_mode: ActiveMode; expires_at: string } | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
    return null;
  }
  const user = findUserById(row.user_id);
  if (!user) return null;
  return { user, activeMode: row.active_mode };
}

export function updateSessionMode(token: string, activeMode: ActiveMode): void {
  const tokenHash = hashToken(token);
  db.prepare(`UPDATE sessions SET active_mode = ? WHERE token_hash = ?`).run(activeMode, tokenHash);
}

export function deleteSession(token: string): void {
  const tokenHash = hashToken(token);
  db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
}

export function deleteUserSessions(userId: number): void {
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(userId);
}

export function updateUserPassword(userId: number, newPassword: string, mustChange: boolean): void {
  const now = new Date().toISOString();
  const hash = hashPassword(newPassword);
  db.prepare(`
    UPDATE users SET password_hash = ?, must_change_password = ?, updated_at = ? WHERE id = ?
  `).run(hash, mustChange ? 1 : 0, now, userId);
}

export function updateUserSignatures(
  userId: number,
  updates: {
    teacherSignature?: string;
    headmasterSignature?: string;
    schoolStamp?: string;
    signaturePlacements?: SignaturePlacementMap;
    syncModules?: boolean;
  },
): UserProfile | null {
  const existing = findUserById(userId);
  if (!existing) return null;
  const now = new Date().toISOString();
  const nextTeacherSig =
    updates.teacherSignature !== undefined ? updates.teacherSignature : existing.teacher_signature || '';
  const nextHeadmasterSig =
    updates.headmasterSignature !== undefined
      ? updates.headmasterSignature
      : existing.headmaster_signature || '';
  const nextSchoolStamp =
    updates.schoolStamp !== undefined ? updates.schoolStamp : existing.school_stamp || '';
  const nextPlacements =
    updates.signaturePlacements !== undefined
      ? updates.signaturePlacements
      : parsePlacementsJson(existing.signature_placements);
  const nextPlacementsJson = JSON.stringify(nextPlacements);

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE users
      SET teacher_signature = ?, headmaster_signature = ?, school_stamp = ?, signature_placements = ?, updated_at = ?
      WHERE id = ?
    `).run(nextTeacherSig, nextHeadmasterSig, nextSchoolStamp, nextPlacementsJson, now, userId);

    if (updates.syncModules) {
      const moduleRows = db
        .prepare(`SELECT id, input_json FROM modules WHERE user_id = ?`)
        .all(userId) as { id: number; input_json: string }[];
      const updateModStmt = db.prepare(`UPDATE modules SET input_json = ?, updated_at = ? WHERE id = ?`);
      for (const row of moduleRows) {
        try {
          const parsedInput = JSON.parse(row.input_json) as ModuleFormInput;
          const syncedInput: ModuleFormInput = {
            ...parsedInput,
            teacherSignature: nextTeacherSig,
            headmasterSignature: nextHeadmasterSig,
            schoolStamp: nextSchoolStamp,
            signaturePlacements: nextPlacements,
          };
          updateModStmt.run(JSON.stringify(syncedInput), now, row.id);
        } catch {
          // skip malformed historical input_json
        }
      }
    }
  });

  tx();
  const updated = findUserById(userId);
  return updated ? toUserProfile(updated) : null;
}



export function listAllUsers(): UserProfile[] {
  const rows = db
    .prepare(`
      SELECT u.*, COUNT(m.id) AS module_count
      FROM users u
      LEFT JOIN modules m ON m.user_id = u.id
      GROUP BY u.id
      ORDER BY CASE WHEN u.role = 'admin' THEN 0 ELSE 1 END, u.created_at DESC
    `)
    .all() as UserRow[];
  return rows.map((r) => toUserProfile(r));
}

export function createTeacherAccount(params: {
  name: string;
  email: string;
  password: string;
  nip?: string;
  schoolName?: string;
}): UserProfile {
  const now = new Date().toISOString();
  const normalizedEmail = params.email.trim().toLowerCase();
  const passwordHash = hashPassword(params.password);
  const info = db
    .prepare(`
      INSERT INTO users (name, email, password_hash, role, nip, school_name, is_active, must_change_password, created_at, updated_at)
      VALUES (?, ?, ?, 'teacher', ?, ?, 1, 1, ?, ?)
    `)
    .run(
      params.name.trim(),
      normalizedEmail,
      passwordHash,
      (params.nip || '').trim(),
      (params.schoolName || '').trim(),
      now,
      now,
    );
  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(info.lastInsertRowid) as UserRow;
  return toUserProfile({ ...row, module_count: 0 });
}

export function updateTeacherAccount(
  id: number,
  updates: {
    name?: string;
    nip?: string;
    schoolName?: string;
    isActive?: boolean;
    resetPassword?: string;
  },
): UserProfile | null {
  const existing = findUserById(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const nextName = updates.name !== undefined ? updates.name.trim() : existing.name;
  const nextNip = updates.nip !== undefined ? updates.nip.trim() : existing.nip;
  const nextSchool = updates.schoolName !== undefined ? updates.schoolName.trim() : existing.school_name;
  const nextActive = updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : existing.is_active;

  if (updates.resetPassword) {
    const newHash = hashPassword(updates.resetPassword);
    db.prepare(`
      UPDATE users
      SET name = ?, nip = ?, school_name = ?, is_active = ?, password_hash = ?, must_change_password = 1, updated_at = ?
      WHERE id = ?
    `).run(nextName, nextNip, nextSchool, nextActive, newHash, now, id);
    deleteUserSessions(id);
  } else {
    db.prepare(`
      UPDATE users
      SET name = ?, nip = ?, school_name = ?, is_active = ?, updated_at = ?
      WHERE id = ?
    `).run(nextName, nextNip, nextSchool, nextActive, now, id);
    if (nextActive === 0) {
      deleteUserSessions(id);
    }
  }

  const updated = db
    .prepare(`
      SELECT u.*, COUNT(m.id) AS module_count
      FROM users u LEFT JOIN modules m ON m.user_id = u.id
      WHERE u.id = ? GROUP BY u.id
    `)
    .get(id) as UserRow;
  return toUserProfile(updated);
}

export function deleteTeacherAccount(id: number): boolean {
  const existing = findUserById(id);
  if (!existing || existing.role === 'admin') return false;
  deleteUserSessions(id);
  const res = db.prepare(`DELETE FROM users WHERE id = ? AND role = 'teacher'`).run(id);
  return res.changes > 0;
}

interface ModuleRow {
  id: number;
  user_id: number;
  author_name?: string;
  author_email?: string;
  title: string;
  jenjang: JenjangType;
  mapel: string;
  fase: string;
  kelas: string;
  semester: SemesterType;
  pertemuan_count: PertemuanCount;
  school_name: string;
  teacher_name: string;
  input_json: string;
  content_json: string;
  created_at: string;
  updated_at: string;
}

function toSavedModuleRecord(row: ModuleRow): SavedModuleRecord {
  return {
    id: row.id,
    userId: row.user_id,
    authorName: row.author_name,
    authorEmail: row.author_email,
    title: row.title,
    jenjang: row.jenjang,
    mapel: row.mapel,
    fase: row.fase,
    kelas: row.kelas,
    semester: row.semester,
    pertemuanCount: row.pertemuan_count,
    schoolName: row.school_name,
    teacherName: row.teacher_name,
    input: JSON.parse(row.input_json) as ModuleFormInput,
    content: JSON.parse(row.content_json) as GeneratedModuleContent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listModulesForUser(userId: number, includeAll: boolean): SavedModuleRecord[] {
  const rows = includeAll
    ? (db
        .prepare(`
          SELECT m.*, u.name AS author_name, u.email AS author_email
          FROM modules m
          JOIN users u ON u.id = m.user_id
          ORDER BY m.updated_at DESC
        `)
        .all() as ModuleRow[])
    : (db
        .prepare(`
          SELECT m.*, u.name AS author_name, u.email AS author_email
          FROM modules m
          JOIN users u ON u.id = m.user_id
          WHERE m.user_id = ?
          ORDER BY m.updated_at DESC
        `)
        .all(userId) as ModuleRow[]);
  return rows.map(toSavedModuleRecord);
}

export function getModuleById(id: number): SavedModuleRecord | null {
  const row = db
    .prepare(`
      SELECT m.*, u.name AS author_name, u.email AS author_email
      FROM modules m
      JOIN users u ON u.id = m.user_id
      WHERE m.id = ? LIMIT 1
    `)
    .get(id) as ModuleRow | undefined;
  return row ? toSavedModuleRecord(row) : null;
}

export function saveModuleRecord(params: {
  userId: number;
  title: string;
  input: ModuleFormInput;
  content: GeneratedModuleContent;
}): SavedModuleRecord {
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO modules (
        user_id, title, jenjang, mapel, fase, kelas, semester, pertemuan_count,
        school_name, teacher_name, input_json, content_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      params.userId,
      params.title,
      params.input.jenjang,
      params.input.mapel,
      params.input.fase,
      params.input.kelas,
      params.input.semester,
      params.input.pertemuanCount,
      params.input.schoolName,
      params.input.teacherName,
      JSON.stringify(params.input),
      JSON.stringify(params.content),
      now,
      now,
    );
  return getModuleById(Number(info.lastInsertRowid))!;
}

export function updateModuleRecord(
  id: number,
  params: { title: string; input: ModuleFormInput; content: GeneratedModuleContent },
): SavedModuleRecord | null {
  const now = new Date().toISOString();
  const res = db
    .prepare(`
      UPDATE modules SET
        title = ?, jenjang = ?, mapel = ?, fase = ?, kelas = ?, semester = ?, pertemuan_count = ?,
        school_name = ?, teacher_name = ?, input_json = ?, content_json = ?, updated_at = ?
      WHERE id = ?
    `)
    .run(
      params.title,
      params.input.jenjang,
      params.input.mapel,
      params.input.fase,
      params.input.kelas,
      params.input.semester,
      params.input.pertemuanCount,
      params.input.schoolName,
      params.input.teacherName,
      JSON.stringify(params.input),
      JSON.stringify(params.content),
      now,
      id,
    );
  if (res.changes === 0) return null;
  return getModuleById(id);
}

export function deleteModuleRecord(id: number): boolean {
  const res = db.prepare(`DELETE FROM modules WHERE id = ?`).run(id);
  return res.changes > 0;
}

interface AttendanceRow {
  id: number;
  user_id: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahun_pelajaran: string;
  roster_json: string;
  records_json: string;
  pertemuan_meta_json: string;
  updated_at: string;
}

export function getAttendanceForClass(params: {
  userId: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahunPelajaran: string;
}): ClassAttendanceState {
  const row = db
    .prepare(`
      SELECT * FROM class_attendance
      WHERE user_id = ? AND kelas = ? AND semester = ? AND mapel = ?
      LIMIT 1
    `)
    .get(params.userId, params.kelas, params.semester, params.mapel) as AttendanceRow | undefined;

  if (!row) {
    return {
      kelas: params.kelas,
      semester: params.semester,
      mapel: params.mapel,
      tahunPelajaran: params.tahunPelajaran,
      students: [],
      records: {},
      pertemuanMeta: {},
    };
  }

  return {
    id: row.id,
    kelas: row.kelas,
    semester: row.semester,
    mapel: row.mapel,
    tahunPelajaran: row.tahun_pelajaran,
    students: JSON.parse(row.roster_json) as StudentRosterItem[],
    records: JSON.parse(row.records_json) as Record<string, AttendanceStatus>,
    pertemuanMeta: JSON.parse(row.pertemuan_meta_json) as Record<
      string,
      { tanggal: string; materiPokok: string; catatan: string }
    >,
    updatedAt: row.updated_at,
  };
}

export function saveAttendanceForClass(params: {
  userId: number;
  state: ClassAttendanceState;
}): ClassAttendanceState {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO class_attendance (
      user_id, kelas, semester, mapel, tahun_pelajaran,
      roster_json, records_json, pertemuan_meta_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, kelas, semester, mapel) DO UPDATE SET
      tahun_pelajaran = excluded.tahun_pelajaran,
      roster_json = excluded.roster_json,
      records_json = excluded.records_json,
      pertemuan_meta_json = excluded.pertemuan_meta_json,
      updated_at = excluded.updated_at
  `).run(
    params.userId,
    params.state.kelas,
    params.state.semester,
    params.state.mapel,
    params.state.tahunPelajaran,
    JSON.stringify(params.state.students),
    JSON.stringify(params.state.records),
    JSON.stringify(params.state.pertemuanMeta),
    now,
  );

  return getAttendanceForClass({
    userId: params.userId,
    kelas: params.state.kelas,
    semester: params.state.semester,
    mapel: params.state.mapel,
    tahunPelajaran: params.state.tahunPelajaran,
  });
}

interface QuizCertificateRow {
  id: number;
  user_id: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahun_pelajaran: string;
  judul_quis: string;
  tanggal_terbit: string;
  nomor_awal: string;
  entries_json: string;
  updated_at: string;
}

export function getQuizCertificateState(params: {
  userId: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  tahunPelajaran: string;
  defaultJudulQuis?: string;
  defaultTanggalTerbit?: string;
}): QuizCertificateState {
  const row = db
    .prepare(`
      SELECT * FROM quiz_certificates
      WHERE user_id = ? AND kelas = ? AND semester = ? AND mapel = ?
      LIMIT 1
    `)
    .get(params.userId, params.kelas, params.semester, params.mapel) as
    | QuizCertificateRow
    | undefined;

  if (!row) {
    return {
      kelas: params.kelas,
      semester: params.semester,
      mapel: params.mapel,
      tahunPelajaran: params.tahunPelajaran,
      judulQuis: params.defaultJudulQuis || '',
      tanggalTerbit: params.defaultTanggalTerbit || '',
      nomorAwal: '',
      entries: [],
    };
  }

  let entries: QuizScoreEntry[] = [];
  try {
    entries = JSON.parse(row.entries_json) as QuizScoreEntry[];
  } catch {
    entries = [];
  }

  return {
    id: row.id,
    kelas: row.kelas,
    semester: row.semester,
    mapel: row.mapel,
    tahunPelajaran: row.tahun_pelajaran,
    judulQuis: row.judul_quis || params.defaultJudulQuis || '',
    tanggalTerbit: row.tanggal_terbit || params.defaultTanggalTerbit || '',
    nomorAwal: row.nomor_awal || '',
    entries: Array.isArray(entries) ? entries : [],
    updatedAt: row.updated_at,
  };
}

export function saveQuizCertificateState(params: {
  userId: number;
  state: QuizCertificateState;
}): QuizCertificateState {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO quiz_certificates (
      user_id, kelas, semester, mapel, tahun_pelajaran,
      judul_quis, tanggal_terbit, nomor_awal, entries_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, kelas, semester, mapel) DO UPDATE SET
      tahun_pelajaran = excluded.tahun_pelajaran,
      judul_quis = excluded.judul_quis,
      tanggal_terbit = excluded.tanggal_terbit,
      nomor_awal = excluded.nomor_awal,
      entries_json = excluded.entries_json,
      updated_at = excluded.updated_at
  `).run(
    params.userId,
    params.state.kelas,
    params.state.semester,
    params.state.mapel,
    params.state.tahunPelajaran,
    params.state.judulQuis,
    params.state.tanggalTerbit,
    params.state.nomorAwal,
    JSON.stringify(params.state.entries),
    now,
  );

  return getQuizCertificateState({
    userId: params.userId,
    kelas: params.state.kelas,
    semester: params.state.semester,
    mapel: params.state.mapel,
    tahunPelajaran: params.state.tahunPelajaran,
    defaultJudulQuis: params.state.judulQuis,
    defaultTanggalTerbit: params.state.tanggalTerbit,
  });
}

export interface InteractiveMediaSnapshotRecord {
  sid: string;
  userId: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  ctx: Record<string, unknown>;
  state: Record<string, unknown>;
  updatedAt: string;
}

export function upsertInteractiveMediaSnapshot(params: {
  userId: number;
  kelas: string;
  semester: SemesterType;
  mapel: string;
  ctx: Record<string, unknown>;
  state: Record<string, unknown>;
}): InteractiveMediaSnapshotRecord {
  const now = new Date().toISOString();
  const existing = db
    .prepare(
      `SELECT sid FROM interactive_media_snapshots WHERE user_id = ? AND kelas = ? AND semester = ? AND mapel = ? LIMIT 1`,
    )
    .get(params.userId, params.kelas, params.semester, params.mapel) as { sid: string } | undefined;

  const sid = existing?.sid || crypto.randomBytes(24).toString('hex');
  db.prepare(`
    INSERT INTO interactive_media_snapshots (
      sid, user_id, kelas, semester, mapel, ctx_json, state_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, kelas, semester, mapel) DO UPDATE SET
      ctx_json = excluded.ctx_json,
      state_json = excluded.state_json,
      updated_at = excluded.updated_at
  `).run(
    sid,
    params.userId,
    params.kelas,
    params.semester,
    params.mapel,
    JSON.stringify(params.ctx),
    JSON.stringify(params.state),
    now,
  );

  return getInteractiveMediaSnapshot(sid)!;
}

export function getInteractiveMediaSnapshot(sid: string): InteractiveMediaSnapshotRecord | null {
  if (!/^[a-f0-9]{48}$/.test(sid)) return null;
  const row = db
    .prepare(`SELECT * FROM interactive_media_snapshots WHERE sid = ? LIMIT 1`)
    .get(sid) as
    | {
        sid: string;
        user_id: number;
        kelas: string;
        semester: SemesterType;
        mapel: string;
        ctx_json: string;
        state_json: string;
        updated_at: string;
      }
    | undefined;

  if (!row) return null;
  let ctx: Record<string, unknown> = {};
  let state: Record<string, unknown> = {};
  try {
    ctx = JSON.parse(row.ctx_json) as Record<string, unknown>;
  } catch {
    ctx = {};
  }
  try {
    state = JSON.parse(row.state_json) as Record<string, unknown>;
  } catch {
    state = {};
  }
  return {
    sid: row.sid,
    userId: row.user_id,
    kelas: row.kelas,
    semester: row.semester,
    mapel: row.mapel,
    ctx,
    state,
    updatedAt: row.updated_at,
  };
}

export function updateInteractiveMediaSnapshotState(params: {
  sid: string;
  state: Record<string, unknown>;
}): InteractiveMediaSnapshotRecord | null {
  const existing = getInteractiveMediaSnapshot(params.sid);
  if (!existing) return null;

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE interactive_media_snapshots SET state_json = ?, updated_at = ? WHERE sid = ?`,
  ).run(JSON.stringify(params.state), now, params.sid);

  // Also persist directly into quiz_certificates when entries are non-preview or explicitly managed
  const rawEntries = Array.isArray(params.state.entries) ? params.state.entries : [];
  const entries: QuizScoreEntry[] = rawEntries
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .filter((item) => typeof item.nama === 'string' && item.nama.trim().length > 0)
    .map((item, idx) => {
      const rawScore = Number(item.skor);
      const skor = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100))
        : 0;
      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `st_${Date.now()}_${idx}`,
        nama: String(item.nama).trim(),
        nis: typeof item.nis === 'string' ? item.nis.trim() : '',
        skor,
        catatan: typeof item.catatan === 'string' ? item.catatan.trim() : '',
      };
    });

  const isPreviewSeed = params.state.isPreviewSeed === true;
  if (!isPreviewSeed) {
    saveQuizCertificateState({
      userId: existing.userId,
      state: {
        kelas: existing.kelas,
        semester: existing.semester,
        mapel: existing.mapel,
        tahunPelajaran:
          typeof existing.ctx.tahunPelajaran === 'string'
            ? existing.ctx.tahunPelajaran
            : '2026/2027',
        judulQuis:
          typeof params.state.judulQuis === 'string' ? params.state.judulQuis.trim() : '',
        tanggalTerbit:
          typeof params.state.tanggalTerbit === 'string' ? params.state.tanggalTerbit.trim() : '',
        nomorAwal:
          typeof params.state.nomorAwal === 'string' ? params.state.nomorAwal.trim() : '',
        entries,
      },
    });
  }

  return getInteractiveMediaSnapshot(params.sid);
}

