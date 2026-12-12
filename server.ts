import dotenv from 'dotenv';
dotenv.config();

import express, { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import path from 'path';
import QRCode from 'qrcode';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_SIGNATURE_PLACEMENTS,
  createInitialAdmin,
  createSession,
  createTeacherAccount,
  deleteModuleRecord,
  deleteSession,
  deleteTeacherAccount,
  ensureEnvAdminUser,
  findUserByEmail,
  findUserById,
  getAttendanceForClass,
  getInteractiveMediaSnapshot,
  getModuleById,
  getQuizCertificateState,
  getSessionUser,
  hasAdminAccount,
  listAllUsers,
  listModulesForUser,
  saveAttendanceForClass,
  saveModuleRecord,
  saveQuizCertificateState,
  toUserProfile,
  updateInteractiveMediaSnapshotState,
  updateModuleRecord,
  updateSessionMode,
  updateTeacherAccount,
  updateUserPassword,
  updateUserSignatures,
  upsertInteractiveMediaSnapshot,
  verifyPassword,
} from './server/db.ts';
import { generateBankSoal50, generateKktpFromModule, generatePaiModule } from './server/gemini.ts';
import type {
  ActiveMode,
  AttendanceStatus,
  ClassAttendanceState,
  GeneratedModuleContent,
  ModuleFormInput,
  QuizCertificateState,
  QuizScoreEntry,
  SemesterType,
  SignaturePlacementMap,
  StudentRosterItem,
  UserProfile,
} from './src/types/module.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface AuthenticatedRequest extends Request {
  authUser?: UserProfile;
  authToken?: string;
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

function sanitizeSignatureDataUrl(val: unknown): string | undefined {
  if (val === undefined) return undefined;
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.length > 2_500_000) return '';
  return SAFE_IMAGE_DATA_URL_RE.test(trimmed) ? trimmed : '';
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeSignaturePlacements(raw: unknown): SignaturePlacementMap | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Partial<SignaturePlacementMap>;
  return {
    headmasterSignature: {
      scale: clampNum(obj.headmasterSignature?.scale, 50, 180, DEFAULT_SIGNATURE_PLACEMENTS.headmasterSignature.scale),
      offsetX: clampNum(obj.headmasterSignature?.offsetX, -120, 120, 0),
      offsetY: clampNum(obj.headmasterSignature?.offsetY, -120, 120, 0),
    },
    schoolStamp: {
      scale: clampNum(obj.schoolStamp?.scale, 50, 180, DEFAULT_SIGNATURE_PLACEMENTS.schoolStamp.scale),
      offsetX: clampNum(obj.schoolStamp?.offsetX, -120, 120, 0),
      offsetY: clampNum(obj.schoolStamp?.offsetY, -120, 120, 0),
    },
    teacherSignature: {
      scale: clampNum(obj.teacherSignature?.scale, 50, 180, DEFAULT_SIGNATURE_PLACEMENTS.teacherSignature.scale),
      offsetX: clampNum(obj.teacherSignature?.offsetX, -120, 120, 0),
      offsetY: clampNum(obj.teacherSignature?.offsetY, -120, 120, 0),
    },
  };
}

function sanitizeModuleInputSignatures(input: ModuleFormInput): ModuleFormInput {
  return {
    ...input,
    teacherSignature: sanitizeSignatureDataUrl(input.teacherSignature) ?? '',
    headmasterSignature: sanitizeSignatureDataUrl(input.headmasterSignature) ?? '',
    schoolStamp: sanitizeSignatureDataUrl(input.schoolStamp) ?? '',
    signaturePlacements:
      sanitizeSignaturePlacements(input.signaturePlacements) ?? DEFAULT_SIGNATURE_PLACEMENTS,
  };
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' });
  }
  const session = getSessionUser(token);
  if (!session) {
    return res.status(401).json({ error: 'Sesi Anda telah berakhir. Silakan login kembali.' });
  }
  if (session.user.is_active !== 1) {
    return res.status(403).json({
      code: 'ACCOUNT_DISABLED',
      error: 'Akun Anda sedang dinonaktifkan oleh Admin. Silakan hubungi Admin Yahya, S.Pd.I.',
    });
  }
  req.authUser = toUserProfile(session.user, session.activeMode);
  req.authToken = token;
  next();
}

function requirePasswordUpdated(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.authUser?.mustChangePassword) {
    return res.status(403).json({
      code: 'MUST_CHANGE_PASSWORD',
      error: 'Anda wajib mengganti kata sandi awal Anda terlebih dahulu sebelum mengakses fitur ini.',
    });
  }
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || req.authUser.role !== 'admin') {
    return res.status(403).json({ error: 'Akses ditolak. Hanya Admin yang diizinkan melakukan tindakan ini.' });
  }
  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  // Public App Info & Bootstrap Status
  app.get('/api/app-info', (req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const adminClaimed = hasAdminAccount() || envPasscode.length > 0;
    const forwardedProto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
    const forwardedHost = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
    const requestOrigin = forwardedHost ? `${forwardedProto.split(',')[0]}://${forwardedHost}` : '';
    const appUrl = (process.env.APP_URL || '').trim() || requestOrigin;

    res.json({
      appName: 'MODUL AJAR SD/MI',
      appUrl,
      adminClaimed,
      defaultAdminName: 'Yahya, S.Pd.I',
      defaultAdminEmail: 'ppgyahya2025@gmail.com',
    });
  });

  // One-time Admin setup when ADMIN_PASSCODE env is unset and no admin exists yet
  app.post('/api/auth/setup-admin', (req: Request, res: Response) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0 || hasAdminAccount()) {
      return res.status(403).json({ error: 'Akun Admin permanen sudah diaktifkan sebelumnya.' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : 'Yahya, S.Pd.I';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const nip = typeof req.body?.nip === 'string' ? req.body.nip.trim() : '';
    const schoolName = typeof req.body?.schoolName === 'string' ? req.body.schoolName.trim() : '';

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Masukkan alamat email Admin yang valid.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata sandi Admin minimal 6 karakter.' });
    }
    if (findUserByEmail(email)) {
      return res.status(409).json({ error: 'Email tersebut sudah terdaftar.' });
    }

    const adminRow = createInitialAdmin({
      name: name || 'Yahya, S.Pd.I',
      email,
      password,
      nip,
      schoolName,
    });
    const token = createSession(adminRow.id, 'admin');
    return res.status(201).json({
      token,
      user: toUserProfile(adminRow, 'admin'),
    });
  });

  // Unified Login for Admin & Teacher
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const defaultAdminEmail = 'ppgyahya2025@gmail.com';
    let userRow = findUserByEmail(email);

    // Honor ADMIN_PASSCODE from environment if configured for the Admin account
    if (envPasscode.length > 0 && email === defaultAdminEmail && safeEqualString(password, envPasscode)) {
      userRow = ensureEnvAdminUser(defaultAdminEmail, envPasscode);
    }

    if (!userRow) {
      return res.status(401).json({ error: 'Email atau kata sandi salah. Pastikan akun Anda sudah didaftarkan Admin.' });
    }

    if (userRow.is_active !== 1) {
      return res.status(403).json({
        code: 'ACCOUNT_DISABLED',
        error: 'Akun Anda sedang dinonaktifkan oleh Admin karena melanggar aturan. Hubungi Admin Yahya, S.Pd.I.',
      });
    }

    const validPassword = verifyPassword(password, userRow.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const initialMode: ActiveMode = userRow.role === 'admin' ? 'admin' : 'teacher';
    const token = createSession(userRow.id, initialMode);
    return res.json({
      token,
      user: toUserProfile(userRow, initialMode),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.authToken) {
      deleteSession(req.authToken);
    }
    res.json({ success: true });
  });

  // Switch Mode for Admin (a. Jadi admin / b. Jadi guru)
  app.post('/api/auth/switch-mode', requireAuth, requirePasswordUpdated, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const mode = req.body?.mode === 'teacher' ? 'teacher' : req.body?.mode === 'admin' ? 'admin' : null;
    if (!mode || !req.authToken || !req.authUser) {
      return res.status(400).json({ error: 'Mode tidak valid.' });
    }
    updateSessionMode(req.authToken, mode);
    res.json({ user: { ...req.authUser, activeMode: mode } });
  });

  // Mandatory self password change for teachers (and optional for admin)
  app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!req.authUser) {
      return res.status(401).json({ error: 'Tidak terautentikasi.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Kata sandi baru minimal harus terdiri dari 6 karakter.' });
    }
    const dbUser = findUserById(req.authUser.id);
    if (!dbUser) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }
    if (!verifyPassword(currentPassword, dbUser.password_hash)) {
      return res.status(400).json({ error: 'Kata sandi saat ini tidak sesuai.' });
    }
    if (req.authUser.mustChangePassword && currentPassword === newPassword) {
      return res.status(400).json({ error: 'Kata sandi baru harus berbeda dari kata sandi awal yang diberikan Admin.' });
    }

    updateUserPassword(dbUser.id, newPassword, false);
    const updatedRow = findUserById(dbUser.id)!;
    return res.json({ user: toUserProfile(updatedRow, req.authUser.activeMode) });
  });

  // Save user's TTD Kepala Sekolah, Stempel Sekolah, TTD Guru Mapel & Placements
  app.put('/api/auth/signatures', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      return res.status(401).json({ error: 'Tidak terautentikasi.' });
    }
    const updates: {
      teacherSignature?: string;
      headmasterSignature?: string;
      schoolStamp?: string;
      signaturePlacements?: SignaturePlacementMap;
      syncModules?: boolean;
    } = {
      syncModules: Boolean(req.body?.syncModules),
    };

    if (req.body?.teacherSignature !== undefined) {
      const cleaned = sanitizeSignatureDataUrl(req.body.teacherSignature);
      if (typeof req.body.teacherSignature === 'string' && req.body.teacherSignature.trim() && !cleaned) {
        return res.status(400).json({ error: 'Format gambar TTD Guru Mapel tidak valid atau terlalu besar.' });
      }
      updates.teacherSignature = cleaned ?? '';
    }

    if (req.body?.headmasterSignature !== undefined) {
      const cleaned = sanitizeSignatureDataUrl(req.body.headmasterSignature);
      if (typeof req.body.headmasterSignature === 'string' && req.body.headmasterSignature.trim() && !cleaned) {
        return res.status(400).json({ error: 'Format gambar TTD Kepala Sekolah tidak valid atau terlalu besar.' });
      }
      updates.headmasterSignature = cleaned ?? '';
    }

    if (req.body?.schoolStamp !== undefined) {
      const cleaned = sanitizeSignatureDataUrl(req.body.schoolStamp);
      if (typeof req.body.schoolStamp === 'string' && req.body.schoolStamp.trim() && !cleaned) {
        return res.status(400).json({ error: 'Format gambar Stempel Sekolah tidak valid atau terlalu besar.' });
      }
      updates.schoolStamp = cleaned ?? '';
    }

    if (req.body?.signaturePlacements !== undefined) {
      updates.signaturePlacements = sanitizeSignaturePlacements(req.body.signaturePlacements);
    }

    const updated = updateUserSignatures(req.authUser.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
    }
    return res.json({
      user: { ...updated, activeMode: req.authUser.activeMode },
    });
  });

  // Admin: Teacher Account Management (Unlimited Teachers)
  app.get('/api/admin/users', requireAuth, requirePasswordUpdated, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    res.json({ users: listAllUsers() });
  });

  app.post('/api/admin/users', requireAuth, requirePasswordUpdated, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const nip = typeof req.body?.nip === 'string' ? req.body.nip.trim() : '';
    const schoolName = typeof req.body?.schoolName === 'string' ? req.body.schoolName.trim() : '';

    if (!name) {
      return res.status(400).json({ error: 'Nama lengkap guru wajib diisi.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Alamat email guru tidak valid.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata sandi awal guru minimal 6 karakter.' });
    }
    if (findUserByEmail(email)) {
      return res.status(409).json({ error: 'Email guru ini sudah terdaftar di sistem.' });
    }

    const created = createTeacherAccount({ name, email, password, nip, schoolName });
    return res.status(201).json({ user: created });
  });

  app.patch('/api/admin/users/:id', requireAuth, requirePasswordUpdated, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId)) {
      return res.status(400).json({ error: 'ID pengguna tidak valid.' });
    }
    const target = findUserById(targetId);
    if (!target) {
      return res.status(404).json({ error: 'Akun guru tidak ditemukan.' });
    }
    if (target.role === 'admin' && req.body?.isActive === false) {
      return res.status(400).json({ error: 'Akun Admin utama tidak dapat dinonaktifkan.' });
    }

    const resetPassword = typeof req.body?.resetPassword === 'string' ? req.body.resetPassword : undefined;
    if (resetPassword !== undefined && resetPassword.length < 6) {
      return res.status(400).json({ error: 'Kata sandi reset minimal 6 karakter.' });
    }

    const updated = updateTeacherAccount(targetId, {
      name: typeof req.body?.name === 'string' ? req.body.name : undefined,
      nip: typeof req.body?.nip === 'string' ? req.body.nip : undefined,
      schoolName: typeof req.body?.schoolName === 'string' ? req.body.schoolName : undefined,
      isActive: typeof req.body?.isActive === 'boolean' ? req.body.isActive : undefined,
      resetPassword,
    });
    return res.json({ user: updated });
  });

  app.delete('/api/admin/users/:id', requireAuth, requirePasswordUpdated, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId)) {
      return res.status(400).json({ error: 'ID pengguna tidak valid.' });
    }
    const target = findUserById(targetId);
    if (!target) {
      return res.status(404).json({ error: 'Akun tidak ditemukan.' });
    }
    if (target.role === 'admin') {
      return res.status(400).json({ error: 'Akun Admin utama tidak boleh dihapus.' });
    }
    const ok = deleteTeacherAccount(targetId);
    if (!ok) {
      return res.status(500).json({ error: 'Gagal menghapus akun guru.' });
    }
    return res.json({ success: true });
  });

  // Generate Modul Ajar & LKPD via Gemini
  app.post('/api/generate', requireAuth, requirePasswordUpdated, async (req: AuthenticatedRequest, res: Response) => {
    const rawInput = req.body?.input as ModuleFormInput | undefined;
    if (!rawInput || !rawInput.mapel || !rawInput.materiPokok || !rawInput.kelas || !rawInput.semester) {
      return res.status(400).json({ error: 'Lengkapi Jenjang, Mata Pelajaran, Kelas, Semester, Pertemuan, dan Materi Pokok.' });
    }

    const parsedCount = Number(rawInput.pertemuanCount);
    const sanitizedCount = parsedCount === 1 || parsedCount === 2 || parsedCount === 3 ? parsedCount : 2;
    const sanitizedInput: ModuleFormInput = {
      ...rawInput,
      pertemuanCount: sanitizedCount,
    };

    try {
      const content = await generatePaiModule(sanitizedInput);
      return res.json({ content });
    } catch (error) {
      console.error('Gemini generation error:', error);
      const message = error instanceof Error ? error.message : 'Gagal menyusun modul ajar dengan AI.';
      return res.status(500).json({ error: message });
    }
  });

  // Generate KKTP linked directly to active module
  app.post('/api/generate-kktp', requireAuth, requirePasswordUpdated, async (req: AuthenticatedRequest, res: Response) => {
    const input = req.body?.input as ModuleFormInput | undefined;
    const tujuanPembelajaran = Array.isArray(req.body?.tujuanPembelajaran)
      ? (req.body.tujuanPembelajaran as string[]).filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim())
      : [];

    if (!input || !input.materiPokok?.trim() || !input.mapel?.trim()) {
      return res.status(400).json({ error: 'Identitas materi modul belum lengkap untuk menyusun KKTP.' });
    }

    try {
      const inputTpLines = (input.tujuanPembelajaran || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const tpList =
        tujuanPembelajaran.length > 0
          ? tujuanPembelajaran
          : inputTpLines.length > 0
            ? inputTpLines
            : [input.materiPokok.trim()];
      const kktp = await generateKktpFromModule(input, tpList);
      return res.json({ kktp });
    } catch (error) {
      console.error('Gemini KKTP generation error:', error);
      const message = error instanceof Error ? error.message : 'Gagal menyusun KKTP otomatis.';
      return res.status(500).json({ error: message });
    }
  });

  // Generate Kisi-Kisi + 50 Pilihan Ganda + 5 Esai linked directly to active module
  app.post('/api/generate-bank-soal', requireAuth, requirePasswordUpdated, async (req: AuthenticatedRequest, res: Response) => {
    const input = req.body?.input as ModuleFormInput | undefined;
    const content = req.body?.content as GeneratedModuleContent | undefined;

    if (!input || !content || !input.materiPokok || !input.mapel) {
      return res.status(400).json({ error: 'Materi modul pembelajaran belum lengkap untuk menyusun 50 soal & esai.' });
    }

    try {
      const bankSoal50 = await generateBankSoal50(input, content);
      return res.json({ bankSoal50 });
    } catch (error) {
      console.error('Gemini Bank Soal generation error:', error);
      const message = error instanceof Error ? error.message : 'Gagal menyusun Kisi-Kisi & 50 Soal otomatis.';
      return res.status(500).json({ error: message });
    }
  });

  // Centralized Class Attendance (Absensi Siswa)
  app.get('/api/attendance', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const kelas = typeof req.query.kelas === 'string' ? req.query.kelas.trim() : '';
    const semesterRaw = typeof req.query.semester === 'string' ? req.query.semester.trim() : '1';
    const semester: SemesterType = semesterRaw === '2' ? '2' : '1';
    const mapel = typeof req.query.mapel === 'string' ? req.query.mapel.trim() : '';
    const tahunPelajaran = typeof req.query.tahunPelajaran === 'string' ? req.query.tahunPelajaran.trim() : '2026/2027';

    if (!kelas || !mapel) {
      return res.status(400).json({ error: 'Parameter kelas dan mapel wajib diisi.' });
    }

    const attendance = getAttendanceForClass({
      userId: req.authUser.id,
      kelas,
      semester,
      mapel,
      tahunPelajaran,
    });
    return res.json({ attendance });
  });

  app.put('/api/attendance', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const body = req.body?.attendance as Partial<ClassAttendanceState> | undefined;
    if (!body || typeof body.kelas !== 'string' || typeof body.mapel !== 'string') {
      return res.status(400).json({ error: 'Data absensi siswa tidak valid.' });
    }

    const validStatuses = new Set<AttendanceStatus>(['H', 'S', 'I', 'A']);
    const students: StudentRosterItem[] = Array.isArray(body.students)
      ? body.students
          .filter((s) => s && typeof s.id === 'string' && typeof s.nama === 'string' && s.nama.trim().length > 0)
          .map((s) => ({
            id: s.id.trim(),
            nis: typeof s.nis === 'string' ? s.nis.trim() : '',
            nama: s.nama.trim(),
            jenisKelamin: s.jenisKelamin === 'P' ? 'P' : 'L',
          }))
      : [];

    const records: Record<string, AttendanceStatus> = {};
    if (body.records && typeof body.records === 'object') {
      for (const [k, v] of Object.entries(body.records)) {
        if (typeof v === 'string' && validStatuses.has(v as AttendanceStatus)) {
          records[k] = v as AttendanceStatus;
        }
      }
    }

    const pertemuanMeta: Record<string, { tanggal: string; materiPokok: string; catatan: string }> = {};
    if (body.pertemuanMeta && typeof body.pertemuanMeta === 'object') {
      for (const [k, meta] of Object.entries(body.pertemuanMeta)) {
        if (meta && typeof meta === 'object') {
          pertemuanMeta[k] = {
            tanggal: typeof meta.tanggal === 'string' ? meta.tanggal : '',
            materiPokok: typeof meta.materiPokok === 'string' ? meta.materiPokok : '',
            catatan: typeof meta.catatan === 'string' ? meta.catatan : '',
          };
        }
      }
    }

    const saved = saveAttendanceForClass({
      userId: req.authUser.id,
      state: {
        kelas: body.kelas.trim(),
        semester: body.semester === '2' ? '2' : '1',
        mapel: body.mapel.trim(),
        tahunPelajaran: typeof body.tahunPelajaran === 'string' ? body.tahunPelajaran.trim() : '2026/2027',
        students,
        records,
        pertemuanMeta,
      },
    });
    return res.json({ attendance: saved });
  });

  // Centralized Quiz Top-3 Certificates (Sertifikat Peringkat 1, 2, 3 Hasil Kuis)
  app.get('/api/quiz-certificates', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const kelas = typeof req.query.kelas === 'string' ? req.query.kelas.trim() : '';
    const semesterRaw = typeof req.query.semester === 'string' ? req.query.semester.trim() : '1';
    const semester: SemesterType = semesterRaw === '2' ? '2' : '1';
    const mapel = typeof req.query.mapel === 'string' ? req.query.mapel.trim() : '';
    const tahunPelajaran = typeof req.query.tahunPelajaran === 'string' ? req.query.tahunPelajaran.trim() : '2026/2027';

    if (!kelas || !mapel) {
      return res.status(400).json({ error: 'Parameter kelas dan mapel wajib diisi.' });
    }

    const certificateState = getQuizCertificateState({
      userId: req.authUser.id,
      kelas,
      semester,
      mapel,
      tahunPelajaran,
    });
    return res.json({ certificateState });
  });

  app.put('/api/quiz-certificates', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const body = req.body?.certificateState as Partial<QuizCertificateState> | undefined;
    if (!body || typeof body.kelas !== 'string' || typeof body.mapel !== 'string') {
      return res.status(400).json({ error: 'Data nilai kuis & sertifikat tidak valid.' });
    }

    const entries: QuizScoreEntry[] = Array.isArray(body.entries)
      ? body.entries
          .filter((item) => item && typeof item.id === 'string' && typeof item.nama === 'string' && item.nama.trim().length > 0)
          .map((item) => {
            const rawScore = Number(item.skor);
            const skor = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100)) : 0;
            return {
              id: item.id.trim(),
              nama: item.nama.trim(),
              nis: typeof item.nis === 'string' ? item.nis.trim() : '',
              skor,
              catatan: typeof item.catatan === 'string' ? item.catatan.trim() : '',
            };
          })
      : [];

    const saved = saveQuizCertificateState({
      userId: req.authUser.id,
      state: {
        kelas: body.kelas.trim(),
        semester: body.semester === '2' ? '2' : '1',
        mapel: body.mapel.trim(),
        tahunPelajaran: typeof body.tahunPelajaran === 'string' ? body.tahunPelajaran.trim() : '2026/2027',
        judulQuis: typeof body.judulQuis === 'string' ? body.judulQuis.trim() : '',
        tanggalTerbit: typeof body.tanggalTerbit === 'string' ? body.tanggalTerbit.trim() : '',
        nomorAwal: typeof body.nomorAwal === 'string' ? body.nomorAwal.trim() : '',
        entries,
      },
    });
    return res.json({ certificateState: saved });
  });

  // Two-way snapshot bridge so "Buka Tab Baru" stays 100% synced even across partitioned iframe storage
  app.post('/api/interactive-media-session', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const rawCtx = (req.body?.ctx && typeof req.body.ctx === 'object' ? req.body.ctx : {}) as Record<string, unknown>;
    const kelas = typeof rawCtx.kelas === 'string' && rawCtx.kelas.trim() ? rawCtx.kelas.trim() : 'Kelas 4';
    const semester: SemesterType = rawCtx.semester === '2' ? '2' : '1';
    const mapel =
      typeof rawCtx.mapel === 'string' && rawCtx.mapel.trim()
        ? rawCtx.mapel.trim()
        : 'Pendidikan Agama Islam dan Budi Pekerti';

    const rawMod = (rawCtx.module && typeof rawCtx.module === 'object' ? rawCtx.module : null) as Record<string, unknown> | null;
    const sanitizeStrList = (arr: unknown, max = 30): string[] =>
      Array.isArray(arr)
        ? arr
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, max)
            .map((s) => s.trim())
        : [];

    const sanitizedModule = rawMod
      ? {
          tujuanPembelajaran: sanitizeStrList(rawMod.tujuanPembelajaran, 20),
          alurTujuanPembelajaran: sanitizeStrList(rawMod.alurTujuanPembelajaran, 20),
          pemahamanBermakna: typeof rawMod.pemahamanBermakna === 'string' ? rawMod.pemahamanBermakna.trim() : '',
          pertanyaanPemantik: sanitizeStrList(rawMod.pertanyaanPemantik, 10),
          materi: (() => {
            const m = (rawMod.materi && typeof rawMod.materi === 'object' ? rawMod.materi : {}) as Record<string, unknown>;
            const dalil = (m.dalilNaqli && typeof m.dalilNaqli === 'object' ? m.dalilNaqli : null) as Record<string, unknown> | null;
            return {
              judulMateri: typeof m.judulMateri === 'string' ? m.judulMateri.trim() : '',
              dalilNaqli: dalil
                ? {
                    sumber: typeof dalil.sumber === 'string' ? dalil.sumber.trim() : '',
                    teksArab: typeof dalil.teksArab === 'string' ? dalil.teksArab.trim() : '',
                    transliterasi:
                      typeof dalil.transliterasi === 'string'
                        ? dalil.transliterasi.trim()
                        : typeof dalil.latin === 'string'
                          ? dalil.latin.trim()
                          : '',
                    latin:
                      typeof dalil.latin === 'string'
                        ? dalil.latin.trim()
                        : typeof dalil.transliterasi === 'string'
                          ? dalil.transliterasi.trim()
                          : '',
                    terjemahan: typeof dalil.terjemahan === 'string' ? dalil.terjemahan.trim() : '',
                  }
                : null,
              uraianMendalam: Array.isArray(m.uraianMendalam)
                ? m.uraianMendalam
                    .slice(0, 12)
                    .map((u: unknown) => {
                      if (typeof u === 'string') return u.trim();
                      const obj = (u && typeof u === 'object' ? u : {}) as Record<string, unknown>;
                      return {
                        subJudul: typeof obj.subJudul === 'string' ? obj.subJudul.trim() : '',
                        penjelasan: typeof obj.penjelasan === 'string' ? obj.penjelasan.trim() : '',
                        contohKonkret: typeof obj.contohKonkret === 'string' ? obj.contohKonkret.trim() : '',
                      };
                    })
                    .filter((u) => (typeof u === 'string' ? u.length > 0 : Boolean(u.subJudul || u.penjelasan)))
                : [],
              tajwidAtauKonsepKunci: Array.isArray(m.tajwidAtauKonsepKunci)
                ? m.tajwidAtauKonsepKunci
                    .slice(0, 16)
                    .map((k: unknown) => {
                      if (typeof k === 'string') return k.trim();
                      const obj = (k && typeof k === 'object' ? k : {}) as Record<string, unknown>;
                      return {
                        istilah: typeof obj.istilah === 'string' ? obj.istilah.trim() : '',
                        lafal: typeof obj.lafal === 'string' ? obj.lafal.trim() : '',
                        penjelasan: typeof obj.penjelasan === 'string' ? obj.penjelasan.trim() : '',
                        contoh: typeof obj.contoh === 'string' ? obj.contoh.trim() : '',
                      };
                    })
                    .filter((k) => (typeof k === 'string' ? k.length > 0 : Boolean(k.istilah || k.penjelasan)))
                : [],
              implementasiKehidupan: sanitizeStrList(m.implementasiKehidupan, 16),
            };
          })(),
          pertemuanList: Array.isArray(rawMod.pertemuanList)
            ? rawMod.pertemuanList.slice(0, 12).map((p: unknown, idx: number) => {
                const obj = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
                return {
                  pertemuanKe: Number(obj.pertemuanKe || idx + 1),
                  judulPertemuan: typeof obj.judulPertemuan === 'string' ? obj.judulPertemuan.trim() : '',
                  alokasiWaktu: typeof obj.alokasiWaktu === 'string' ? obj.alokasiWaktu.trim() : '',
                  tujuanKhusus: typeof obj.tujuanKhusus === 'string' ? obj.tujuanKhusus.trim() : '',
                  memahami: sanitizeStrList(obj.memahami, 10),
                  mengaplikasikan: sanitizeStrList(obj.mengaplikasikan, 10),
                  refleksiInti: sanitizeStrList(obj.refleksiInti, 10),
                };
              })
            : [],
          soalPilihanGanda: Array.isArray(rawMod.soalPilihanGanda)
            ? rawMod.soalPilihanGanda
                .slice(0, 50)
                .map((q: unknown, idx: number) => {
                  const obj = (q && typeof q === 'object' ? q : {}) as Record<string, unknown>;
                  return {
                    nomor: Number(obj.nomor || idx + 1),
                    pertanyaan: typeof obj.pertanyaan === 'string' ? obj.pertanyaan.trim() : '',
                    pilihan: Array.isArray(obj.pilihan)
                      ? obj.pilihan.slice(0, 5).map((opt) => String(opt || '').trim()).filter(Boolean)
                      : [],
                    kunciJawaban: typeof obj.kunciJawaban === 'string' ? obj.kunciJawaban.trim() : 'A',
                    pembahasan: typeof obj.pembahasan === 'string' ? obj.pembahasan.trim() : '',
                  };
                })
                .filter((q) => q.pertanyaan && q.pilihan.length >= 2)
            : [],
          refleksiSiswa: sanitizeStrList(rawMod.refleksiSiswa, 10),
          refleksiGuru: sanitizeStrList(rawMod.refleksiGuru, 10),
          mediaDigital: Array.isArray(rawMod.mediaDigital) ? rawMod.mediaDigital.slice(0, 12) : [],
        }
      : undefined;

    const sanitizedAttendance = Array.isArray(rawCtx.attendanceStudents)
      ? rawCtx.attendanceStudents
          .slice(0, 80)
          .map((st: unknown) => {
            const obj = (st && typeof st === 'object' ? st : {}) as Record<string, unknown>;
            return {
              nama: typeof obj.nama === 'string' ? obj.nama.trim() : '',
              nis: typeof obj.nis === 'string' ? obj.nis.trim() : '',
            };
          })
          .filter((st) => Boolean(st.nama))
      : undefined;

    const sanitizedCtx: Record<string, unknown> = {
      jenjang: typeof rawCtx.jenjang === 'string' ? rawCtx.jenjang : '',
      fase: typeof rawCtx.fase === 'string' ? rawCtx.fase : '',
      schoolName: typeof rawCtx.schoolName === 'string' && rawCtx.schoolName.trim() ? rawCtx.schoolName.trim() : 'SD/MI Negeri',
      mapel,
      kelas,
      semester,
      tahunPelajaran: typeof rawCtx.tahunPelajaran === 'string' ? rawCtx.tahunPelajaran : '2026/2027',
      modelPembelajaran: typeof rawCtx.modelPembelajaran === 'string' ? rawCtx.modelPembelajaran : '',
      alokasiWaktu: typeof rawCtx.alokasiWaktu === 'string' ? rawCtx.alokasiWaktu : '',
      materiPokok:
        typeof rawCtx.materiPokok === 'string' && rawCtx.materiPokok.trim()
          ? rawCtx.materiPokok.trim()
          : 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)',
      capaianPembelajaran: typeof rawCtx.capaianPembelajaran === 'string' ? rawCtx.capaianPembelajaran : '',
      tujuanPembelajaranInput: typeof rawCtx.tujuanPembelajaranInput === 'string' ? rawCtx.tujuanPembelajaranInput : '',
      alurTujuanPembelajaranInput: typeof rawCtx.alurTujuanPembelajaranInput === 'string' ? rawCtx.alurTujuanPembelajaranInput : '',
      teacherName: typeof rawCtx.teacherName === 'string' ? rawCtx.teacherName : req.authUser.name,
      teacherNip: typeof rawCtx.teacherNip === 'string' ? rawCtx.teacherNip : '-',
      headmasterName: typeof rawCtx.headmasterName === 'string' ? rawCtx.headmasterName : 'Kepala Sekolah',
      headmasterNip: typeof rawCtx.headmasterNip === 'string' ? rawCtx.headmasterNip : '-',
      kotaTanggal: typeof rawCtx.kotaTanggal === 'string' ? rawCtx.kotaTanggal : '2026',
      headmasterSignature: sanitizeSignatureDataUrl(rawCtx.headmasterSignature) ?? '',
      schoolStamp: sanitizeSignatureDataUrl(rawCtx.schoolStamp) ?? '',
      teacherSignature: sanitizeSignatureDataUrl(rawCtx.teacherSignature) ?? '',
      signaturePlacements: sanitizeSignaturePlacements(rawCtx.signaturePlacements) ?? DEFAULT_SIGNATURE_PLACEMENTS,
      ...(sanitizedModule ? { module: sanitizedModule } : {}),
      ...(sanitizedAttendance && sanitizedAttendance.length > 0 ? { attendanceStudents: sanitizedAttendance } : {}),
    };

    let stateObj = (req.body?.state && typeof req.body.state === 'object' ? req.body.state : null) as Record<string, unknown> | null;
    if (!stateObj) {
      const dbCert = getQuizCertificateState({
        userId: req.authUser.id,
        kelas,
        semester,
        mapel,
        tahunPelajaran: String(sanitizedCtx.tahunPelajaran || '2026/2027'),
        defaultJudulQuis: sanitizedCtx.materiPokok ? `Kuis Evaluasi ${String(sanitizedCtx.materiPokok)}` : '',
        defaultTanggalTerbit: String(sanitizedCtx.kotaTanggal || ''),
      });
      stateObj = {
        ...dbCert,
        isPreviewSeed: dbCert.entries.length === 0,
      };
    }

    const snapshot = upsertInteractiveMediaSnapshot({
      userId: req.authUser.id,
      kelas,
      semester,
      mapel,
      ctx: sanitizedCtx,
      state: stateObj,
    });
    return res.json({
      sid: snapshot.sid,
      updatedAt: snapshot.updatedAt,
      snapshot: {
        ctx: snapshot.ctx,
        state: snapshot.state,
        updatedAt: snapshot.updatedAt,
      },
    });
  });

  const isValidMediaSid = (val: unknown): val is string =>
    typeof val === 'string' && /^[a-f0-9]{16,64}$/i.test(val.trim());

  app.get('/api/interactive-media-snapshot/:sid', (req: Request, res: Response) => {
    const sid = typeof req.params.sid === 'string' ? req.params.sid.trim() : '';
    if (!isValidMediaSid(sid)) {
      return res.status(400).json({ error: 'Format ID sesi media tidak valid.' });
    }
    const snapshot = getInteractiveMediaSnapshot(sid);
    if (!snapshot) {
      return res.status(404).json({ error: 'Snapshot tidak ditemukan.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      snapshot: {
        ctx: snapshot.ctx,
        state: snapshot.state,
        updatedAt: snapshot.updatedAt,
      },
    });
  });

  app.put('/api/interactive-media-snapshot/:sid', (req: Request, res: Response) => {
    const sid = typeof req.params.sid === 'string' ? req.params.sid.trim() : '';
    if (!isValidMediaSid(sid)) {
      return res.status(400).json({ error: 'Format ID sesi media tidak valid.' });
    }
    const state = req.body?.state;
    if (!state || typeof state !== 'object') {
      return res.status(400).json({ error: 'Payload state tidak valid.' });
    }
    const updated = updateInteractiveMediaSnapshotState({
      sid,
      state: state as Record<string, unknown>,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Snapshot tidak ditemukan.' });
    }
    return res.json({
      snapshot: {
        ctx: updated.ctx,
        state: updated.state,
        updatedAt: updated.updatedAt,
      },
    });
  });

  app.post('/api/student-media-login/:sid', (req: Request, res: Response) => {
    const sid = typeof req.params.sid === 'string' ? req.params.sid.trim() : '';
    if (!isValidMediaSid(sid)) {
      return res.status(400).json({ error: 'Tautan media pembelajaran siswa tidak valid.' });
    }
    const snapshot = getInteractiveMediaSnapshot(sid);
    if (!snapshot) {
      return res.status(404).json({ error: 'Sesi media pembelajaran guru tidak ditemukan atau sudah kedaluwarsa.' });
    }

    const rawNama = typeof req.body?.nama === 'string' ? req.body.nama.trim().replace(/\s+/g, ' ') : '';
    const rawNis = typeof req.body?.nis === 'string' ? req.body.nis.trim().slice(0, 32) : '';

    if (rawNama.length < 2 || rawNama.length > 80) {
      return res.status(400).json({ error: 'Silakan isi nama lengkap siswa (minimal 2 karakter).' });
    }

    const roster = Array.isArray(snapshot.ctx?.attendanceStudents)
      ? (snapshot.ctx.attendanceStudents as Array<{ nama?: string; nis?: string }>)
      : [];

    const matched = roster.find((st) => {
      const stNama = String(st.nama || '').trim().toLowerCase();
      const stNis = String(st.nis || '').trim();
      if (rawNis && stNis && stNis.toLowerCase() === rawNis.toLowerCase()) return true;
      return stNama === rawNama.toLowerCase();
    });

    const canonicalNama = matched?.nama ? String(matched.nama).trim() : rawNama;
    const canonicalNis = rawNis || (matched?.nis ? String(matched.nis).trim() : '');

    return res.json({
      student: {
        nama: canonicalNama,
        nis: canonicalNis,
        matchedRoster: Boolean(matched),
      },
    });
  });

  app.post('/api/student-media-attempt/:sid', (req: Request, res: Response) => {
    const sid = typeof req.params.sid === 'string' ? req.params.sid.trim() : '';
    if (!isValidMediaSid(sid)) {
      return res.status(400).json({ error: 'Format ID sesi media tidak valid.' });
    }
    const snapshot = getInteractiveMediaSnapshot(sid);
    if (!snapshot) {
      return res.status(404).json({ error: 'Snapshot tidak ditemukan.' });
    }

    const nama = typeof req.body?.nama === 'string' ? req.body.nama.trim().slice(0, 80) : '';
    const nis = typeof req.body?.nis === 'string' ? req.body.nis.trim().slice(0, 32) : '';
    const rawScore = Number(req.body?.skor);
    const level = typeof req.body?.level === 'string' ? req.body.level.trim().slice(0, 24) : '';

    if (!nama || !Number.isFinite(rawScore)) {
      return res.status(400).json({ error: 'Data hasil kuis siswa tidak valid.' });
    }
    const cleanScore = Math.max(0, Math.min(100, Math.round(rawScore * 100) / 100));

    const prevState = (snapshot.state && typeof snapshot.state === 'object' ? snapshot.state : {}) as Record<string, unknown>;
    const prevEntries = Array.isArray(prevState.entries)
      ? (prevState.entries as Array<Record<string, unknown>>).map((item) => ({ ...item }))
      : [];

    const existingIdx = prevEntries.findIndex(
      (item) => String(item.nama || '').trim().toLowerCase() === nama.toLowerCase(),
    );

    if (existingIdx >= 0) {
      prevEntries[existingIdx] = {
        ...prevEntries[existingIdx],
        skor: Math.max(Number(prevEntries[existingIdx].skor || 0), cleanScore),
        nis: String(prevEntries[existingIdx].nis || '').trim() || nis,
        catatan: level ? `Level ${level}` : String(prevEntries[existingIdx].catatan || ''),
      };
    } else {
      prevEntries.push({
        id: `qz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        nama,
        nis,
        skor: cleanScore,
        catatan: level ? `Level ${level}` : 'Kuis Media Siswa',
      });
    }

    const updated = updateInteractiveMediaSnapshotState({
      sid,
      state: {
        ...prevState,
        isPreviewSeed: false,
        entries: prevEntries,
        updatedAt: new Date().toISOString(),
      },
    });
    if (!updated) {
      return res.status(404).json({ error: 'Snapshot tidak ditemukan.' });
    }
    return res.json({
      snapshot: {
        ctx: updated.ctx,
        state: updated.state,
        updatedAt: updated.updatedAt,
      },
    });
  });

  // Stateless SVG QR Code generator for standalone New Tab certificate verification
  app.get('/api/cert-qr', async (req: Request, res: Response) => {
    const raw = typeof req.query.data === 'string' ? req.query.data.slice(0, 650) : '';
    if (!raw) {
      return res.status(400).send('Missing QR data');
    }
    try {
      const svg = await QRCode.toString(raw, {
        type: 'svg',
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 120,
        color: { dark: '#092D23', light: '#FFFDF8' },
      });
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.type('image/svg+xml; charset=utf-8').send(svg);
    } catch {
      return res.status(500).send('Failed to generate QR code');
    }
  });

  // Embedded Interactive Media App (shared between Teacher Mode & Student Direct Portal)
  const INTERACTIVE_MEDIA_ORIGIN = 'https://gentle-gelato-4c79a3.netlify.app';
  let cachedMediaHtml: { html: string; fetchedAt: number } | null = null;

  async function renderInteractiveMediaPage(
    req: Request,
    res: Response,
    options: { sidParam: string; studentMode: boolean },
  ) {
    try {
      const sidParam = options.sidParam.trim();
      const serverSnapshot = isValidMediaSid(sidParam) ? getInteractiveMediaSnapshot(sidParam) : null;

      if (options.studentMode && !serverSnapshot) {
        return res.status(404).type('text/html; charset=utf-8').send(`
          <!DOCTYPE html>
          <html lang="id">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>Tautan Media Siswa Tidak Ditemukan</title>
            </head>
            <body style="font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:linear-gradient(135deg,#064e3b,#0f172a);color:#f8fafc;padding:24px;">
              <div style="max-width:440px;width:100%;background:#ffffff;color:#0f172a;border-radius:20px;padding:28px;text-align:center;box-shadow:0 24px 50px rgba(0,0,0,0.3);">
                <div style="width:52px;height:52px;margin:0 auto 14px;border-radius:14px;background:#fef3c7;color:#b45309;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;">!</div>
                <h1 style="margin:0 0 8px;font-size:20px;">Tautan Media Siswa Belum Tersedia</h1>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
                  Pastikan Anda menggunakan tautan lengkap terbaru yang dibagikan oleh guru mata pelajaran dari menu <strong>Media Pembelajaran Interaktif</strong>.
                </p>
              </div>
            </body>
          </html>
        `);
      }

      const now = Date.now();
      let rawHtml = '';
      if (cachedMediaHtml && now - cachedMediaHtml.fetchedAt < 5 * 60 * 1000) {
        rawHtml = cachedMediaHtml.html;
      } else {
        try {
          const upstream = await fetch(INTERACTIVE_MEDIA_ORIGIN, {
            headers: { Accept: 'text/html' },
            signal: AbortSignal.timeout(8000),
          });
          if (!upstream.ok) {
            throw new Error(`Upstream HTTP ${upstream.status}`);
          }
          rawHtml = await upstream.text();
          cachedMediaHtml = { html: rawHtml, fetchedAt: now };
        } catch (fetchErr) {
          if (cachedMediaHtml?.html) {
            rawHtml = cachedMediaHtml.html;
          } else {
            throw fetchErr;
          }
        }
      }

      const ssrCtx = (serverSnapshot && serverSnapshot.ctx ? serverSnapshot.ctx : {}) as Record<string, unknown>;
      const ssrEscape = (val: unknown) =>
        String(val || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      const ssrMapel = String(ssrCtx.mapel || 'Pendidikan Agama Islam dan Budi Pekerti');
      const ssrKelas = String(ssrCtx.kelas || 'Kelas 4');
      const ssrSchool = String(ssrCtx.schoolName || 'SD/MI Negeri');
      const ssrTeacher = String(ssrCtx.teacherName || 'Guru Mata Pelajaran');
      const ssrMateri = String(
        ssrCtx.materiPokok || 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)',
      );

      // Remove Netlify HUD snippet and pre-sanitize upstream "Tokoh Penyebar Ajaran Islam" defaults before paint
      let patchedHtml = rawHtml
        .replace(/<script[^>]*\/\.netlify\/scripts\/hud[^>]*><\/script>/gi, '')
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${ssrEscape(ssrMateri)} — ${ssrEscape(ssrMapel)} (${ssrEscape(ssrKelas)})</title>`)
        .replace(/PAI\s*&amp;\s*Budi Pekerti|PAI & Budi Pekerti/g, ssrEscape(ssrMapel))
        .replace(/Target Kompetensi Kelas X/g, `Target Kompetensi ${ssrEscape(ssrKelas)}`)
        .replace(/SMAN 2 Kuala Mandor B &bull; Tokoh Penyebar Ajaran Islam di Indonesia/g, `${ssrEscape(ssrSchool)} &bull; ${ssrEscape(ssrMateri)}`)
        .replace(/SMAN 2 Kuala Mandor B/g, ssrEscape(ssrSchool))
        .replace(/Tokoh Penyebar Ajaran Islam di Indonesia/g, ssrEscape(ssrMateri))
        .replace(/<h3>Materi Tokoh<\/h3>|<h3([^>]*)>Materi Tokoh<\/h3>/gi, '<h3$1>Materi Pelajaran</h3>')
        .replace(/Profil 7 Tokoh Penyebar Islam/gi, ssrEscape(ssrMateri))
        .replace(/Simulasi Peta Dakwah/gi, 'Eksplorasi Konsep')
        .replace(/Eksplorasi Wilayah Penyebaran/gi, 'Pendalaman Konsep & Penerapan')
        .replace(/Mini Game Tokoh/gi, 'Mini Game Konsep')
        .replace(/Matching Peran &amp; Kesultanan|Matching Peran & Kesultanan/gi, 'Pasangkan Istilah & Makna Materi')
        .replace(/Modul Interaktif:\s*Tokoh Penyebar Islam di Nusantara/gi, `Materi Terpadu: ${ssrEscape(ssrMateri)}`)
        .replace(/Pilih nama tokoh di bawah untuk membaca riwayat dan strategi dakwahnya/gi, 'Pelajari dalil, konsep kunci, dan penerapan materi ajar')
        .replace(/Simulasi Virtual:\s*"Eksplorator Peta Tokoh Penyebar Islam"/gi, `Eksplorasi Konsep: ${ssrEscape(ssrMateri)}`)
        .replace(/Klik wilayah pada peta\/tombol untuk melihat tokoh penyebar Islam yang bertugas!/gi, 'Klik konsep kunci untuk mempelajari makna dan teladan penerapannya!')
        .replace(/Masukkan Nama Siswa Kelas X \(Untuk Sertifikat\):/gi, `Masukkan Nama Siswa ${ssrEscape(ssrKelas)} (Untuk Sertifikat):`)
        .replace(/Contoh:\s*Shaka \/ Haflasea/gi, 'Ketik nama lengkap siswa...')
        .replace(/Uji Pengetahuan Tokoh Penyebar Islam di Indonesia/gi, `Uji Pemahaman ${ssrEscape(ssrMateri)}`)
        .replace(/Media Pembelajaran PAI &bull; Tokoh Penyebar Islam/gi, `Media Pembelajaran ${ssrEscape(ssrMapel)} &bull; ${ssrEscape(ssrMateri)}`)
        .replace(/Log Rekap Presensi Kelas X/gi, `Log Rekap Presensi ${ssrEscape(ssrKelas)}`)
        .replace(/Papan Sticky Notes Kelas X/gi, `Papan Sticky Notes ${ssrEscape(ssrKelas)}`)
        .replace(/Papan Refleksi Digital Siswa Kelas X/gi, `Papan Refleksi Digital Siswa ${ssrEscape(ssrKelas)}`)
        .replace(/Tuliskan inspirasi dan komitmen kebaikanmu setelah mempelajari kisah para tokoh!/gi, `Tuliskan refleksi dan komitmen kebaikanmu setelah mempelajari ${ssrEscape(ssrMateri)}!`)
        .replace(/Media Pembelajaran Interaktif PAI &bull; Kelas X/gi, `Media Pembelajaran Interaktif ${ssrEscape(ssrMapel)} &bull; ${ssrEscape(ssrKelas)}`)
        .replace(/Kelas X/g, ssrEscape(ssrKelas))
        .replace(/Yahya, S\.Pd\.I\.?/g, ssrEscape(ssrTeacher));

      if (!/<base\s/i.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(
          /<head([^>]*)>/i,
          `<head$1>\n  <base href="${INTERACTIVE_MEDIA_ORIGIN}/">`,
        );
      }

      const card10Html = `
                <!-- Card 10: Sertifikat Juara Kuis (Posisi Kanan Papan Refleksi) -->
                <div onclick="openTop3CertificateFromMedia()" class="bg-white p-5 rounded-3xl border-3 border-amber-500 shadow-bouncy hover:-translate-y-1 transition cursor-pointer text-center group">
                    <div class="w-16 h-16 mx-auto bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center text-3xl mb-3 group-hover:scale-110 transition">
                        <i class="fa-solid fa-award"></i>
                    </div>
                    <h3 class="font-bold text-lg text-slate-800">Sertifikat Juara</h3>
                    <p class="text-xs text-slate-500 mt-1">Khusus Peringkat 1, 2 &amp; 3 Kuis</p>
                </div>`;

      const card9GridRegex =
        /(<!--\s*Card 9:\s*Refleksi\s*-->[\s\S]*?Papan Refleksi[\s\S]*?<\/div>\s*)(<\/div>\s*<\/section>)/i;
      if (card9GridRegex.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(card9GridRegex, `$1${card10Html}\n            $2`);
      }

      const gamesSectionHtml = `
        <!-- MINI GAME KONSEP & MAKNA MATERI -->
        <section id="sec-games" class="spa-section hidden space-y-6">
            <div class="bg-white p-6 rounded-3xl shadow-lg border-2 border-teal-100">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 bg-teal-500 text-white rounded-2xl flex items-center justify-center text-2xl font-bold shadow-bouncy">
                            <i class="fa-solid fa-gamepad"></i>
                        </div>
                        <div>
                            <h2 id="game-section-title" class="text-2xl font-bold text-slate-800">Mini Game: Pasangkan Konsep &amp; Makna</h2>
                            <p id="game-section-subtitle" class="text-sm text-slate-500">Cocokkan istilah kunci materi dengan arti dan penerapannya secara tepat!</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="bg-teal-50 border border-teal-200 text-teal-800 px-4 py-2 rounded-xl text-sm font-extrabold">
                            Skor: <span id="game-score">0 / 4</span>
                        </span>
                        <button type="button" onclick="initGame()" class="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-xl text-xs shadow-bouncy-amber bouncy-btn">
                            <i class="fa-solid fa-rotate-right mr-1"></i> Ulangi Game
                        </button>
                    </div>
                </div>
                <div id="game-status-msg" class="bg-teal-50 border border-teal-200 text-teal-900 text-xs md:text-sm font-semibold px-4 py-3 rounded-2xl mb-5">
                    Klik 1 konsep di kolom kiri, lalu klik 1 makna/contoh yang sesuai di kolom kanan.
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-2.5">
                        <h3 class="text-xs font-extrabold uppercase tracking-wider text-teal-700 mb-2">Kolom Kiri: Konsep / Istilah</h3>
                        <div id="game-left-list" class="space-y-2.5"></div>
                    </div>
                    <div class="space-y-2.5">
                        <h3 class="text-xs font-extrabold uppercase tracking-wider text-amber-700 mb-2">Kolom Kanan: Makna / Teladan</h3>
                        <div id="game-right-list" class="space-y-2.5"></div>
                    </div>
                </div>
            </div>
        </section>`;

      if (!/id=["']sec-games["']/i.test(patchedHtml) && /<\/main>/i.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(/<\/main>/i, `${gamesSectionHtml}\n    </main>`);
      }

      const standaloneCertSection = `
        <!-- 10. SECTION: SERTIFIKAT JUARA KUIS (PERINGKAT 1, 2, 3) -->
        <section id="sec-sertifikat-top3" class="spa-section hidden">
            <div class="archival-shell">
                <div class="no-print archival-toolbar">
                    <div class="archival-toolbar-title">
                        <div class="archival-toolbar-icon">
                            <i class="fa-solid fa-award"></i>
                        </div>
                        <div>
                            <h2>Sertifikat Juara Kuis (Peringkat 1, 2, &amp; 3)</h2>
                            <p>Khusus 3 siswa dengan nilai kuis tertinggi, lengkap dengan TTD, stempel, dan barcode verifikasi identitas siswa.</p>
                        </div>
                    </div>
                    <div class="archival-toolbar-actions">
                        <button onclick="switchSection('home')" class="archival-btn-secondary">
                            <i class="fa-solid fa-arrow-left" style="margin-right:6px;"></i> Kembali ke Media
                        </button>
                        <button onclick="window.print()" class="archival-btn-primary">
                            <i class="fa-solid fa-print" style="margin-right:6px;color:#FCD34D;"></i> Cetak / PDF (1–3)
                        </button>
                    </div>
                </div>

                <div class="no-print archival-filter-bar" id="standalone-cert-filter-bar">
                    <div class="archival-filter-group">
                        <button type="button" data-rank-filter="all" onclick="setStandaloneRankFilter('all')" class="archival-filter-btn active">Semua (Peringkat 1–3)</button>
                        <button type="button" data-rank-filter="1" onclick="setStandaloneRankFilter(1)" class="archival-filter-btn">Peringkat 1</button>
                        <button type="button" data-rank-filter="2" onclick="setStandaloneRankFilter(2)" class="archival-filter-btn">Peringkat 2</button>
                        <button type="button" data-rank-filter="3" onclick="setStandaloneRankFilter(3)" class="archival-filter-btn">Peringkat 3</button>
                    </div>
                    <span class="archival-print-note">Setiap sertifikat peringkat 1–3 dicetak 1 halaman A4 Landscape.</span>
                </div>

                <div id="standalone-top3-certificates" class="archival-certs-stack"></div>

                <div class="no-print archival-manage-wrap">
                    <h3 class="archival-manage-title">Kelola Data Kuis &amp; Nilai Siswa</h3>
                    <div class="archival-settings-grid">
                        <div>
                            <label for="standalone-meta-judul">Judul / Nama Kuis</label>
                            <input type="text" id="standalone-meta-judul" oninput="updateStandaloneMetaField('judulQuis', this.value)" placeholder="Kuis Evaluasi...">
                        </div>
                        <div>
                            <label for="standalone-meta-tanggal">Kota &amp; Tanggal Sertifikat</label>
                            <input type="text" id="standalone-meta-tanggal" oninput="updateStandaloneMetaField('tanggalTerbit', this.value)" placeholder="Kuala Mandor B, 2026">
                        </div>
                        <div>
                            <label for="standalone-meta-nomor">Nomor Sertifikat (Opsional)</label>
                            <input type="text" id="standalone-meta-nomor" oninput="updateStandaloneMetaField('nomorAwal', this.value)" placeholder="Contoh: 421.2/SERT-KUIS/2026">
                        </div>
                    </div>

                    <div class="archival-input-bar">
                        <div style="flex:1;min-width:180px;">
                            <label>Tambah Nama Siswa</label>
                            <input type="text" id="standalone-cert-nama" placeholder="Nama lengkap siswa...">
                        </div>
                        <div style="width:140px;">
                            <label>NIS / NISN (Opsional)</label>
                            <input type="text" id="standalone-cert-nis" placeholder="Contoh: 2026001">
                        </div>
                        <div style="width:110px;">
                            <label>Nilai Kuis</label>
                            <input type="number" id="standalone-cert-skor" min="0" max="100" step="0.5" value="95" style="font-weight:700;">
                        </div>
                        <button onclick="addStandaloneQuizScore()" class="archival-btn-primary">
                            <i class="fa-solid fa-plus" style="margin-right:6px;color:#FCD34D;"></i> Tambah Nilai
                        </button>
                    </div>

                    <div id="standalone-scores-table-wrap"></div>
                </div>
            </div>
        </section>`;

      const studentPortalMarkup = options.studentMode
        ? `
        <div id="student-login-gate" style="position:fixed;inset:0;z-index:9999;background:linear-gradient(135deg,rgba(6,78,59,0.96),rgba(15,23,42,0.96));backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:'Inter',system-ui,sans-serif;">
          <div style="width:100%;max-width:460px;background:#ffffff;border-radius:24px;border:2px solid #fbbf24;box-shadow:0 28px 60px rgba(0,0,0,0.38);overflow:hidden;">
            <div style="background:linear-gradient(90deg,#064e3b,#0f766e);color:#ffffff;padding:22px 24px;">
              <div style="display:inline-flex;align-items:center;gap:6px;background:#fbbf24;color:#0f172a;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;padding:4px 10px;border-radius:8px;margin-bottom:10px;">
                <i class="fa-solid fa-user-graduate"></i> Login Siswa · Media Interaktif
              </div>
              <h2 id="student-gate-materi" style="margin:0;font-size:19px;font-weight:800;line-height:1.3;">Media Pembelajaran Interaktif</h2>
              <p id="student-gate-meta" style="margin:6px 0 0;font-size:12px;color:#d1fae5;"></p>
            </div>
            <form id="student-login-form" onsubmit="return window.submitStudentMediaLogin(event)" style="padding:22px 24px;display:flex;flex-direction:column;gap:14px;">
              <div id="student-roster-picker-wrap" style="display:none;">
                <label for="student-roster-select" style="display:block;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:5px;">Pilih Nama Siswa dari Daftar Kelas (Opsional)</label>
                <select id="student-roster-select" onchange="window.onPickStudentRoster(this.value)" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:13px;background:#f8fafc;color:#0f172a;">
                  <option value="">-- Pilih nama Anda atau ketik manual di bawah --</option>
                </select>
              </div>
              <div>
                <label for="student-login-nama" style="display:block;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:5px;">Nama Lengkap Siswa <span style="color:#dc2626;">*</span></label>
                <input type="text" id="student-login-nama" required minlength="2" maxlength="80" placeholder="Masukkan nama lengkap Anda..." style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:13px;color:#0f172a;box-sizing:border-box;" />
              </div>
              <div>
                <label for="student-login-nis" style="display:block;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:5px;">NIS / Nomor Absen (Opsional)</label>
                <input type="text" id="student-login-nis" maxlength="32" placeholder="Contoh: 2026001 atau 07" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:13px;color:#0f172a;box-sizing:border-box;" />
              </div>
              <div id="student-login-error" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:10px;padding:9px 12px;font-size:12px;font-weight:600;"></div>
              <button type="submit" id="student-login-submit" style="background:#065f46;color:#ffffff;border:none;border-radius:12px;padding:12px 16px;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 6px 16px rgba(6,95,70,0.28);">
                <i class="fa-solid fa-right-to-bracket" style="margin-right:6px;color:#fde68a;"></i> Masuk ke Media Pembelajaran
              </button>
              <p style="margin:0;font-size:11px;color:#64748b;text-align:center;">
                Akses khusus siswa hanya untuk mengikuti pembelajaran, kuis interaktif, refleksi, presensi, dan melihat sertifikat juara.
              </p>
            </form>
          </div>
        </div>
        <div id="student-session-bar" class="no-print" style="display:none;background:#064e3b;color:#ffffff;padding:8px 16px;font-family:'Inter',system-ui,sans-serif;font-size:12px;border-bottom:2px solid #fbbf24;">
          <div style="max-width:1280px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="background:#fbbf24;color:#0f172a;font-weight:800;padding:2px 8px;border-radius:6px;font-size:11px;">MODE SISWA</span>
              <span>Siswa Aktif: <strong id="student-bar-name">-</strong> <span id="student-bar-nis" style="color:#a7f3d0;"></span></span>
            </div>
            <button type="button" onclick="window.logoutStudentMedia()" style="background:rgba(255,255,255,0.16);color:#ffffff;border:1px solid rgba(255,255,255,0.28);border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">
              <i class="fa-solid fa-arrow-right-from-bracket" style="margin-right:4px;"></i> Ganti Siswa / Keluar
            </button>
          </div>
        </div>`
        : '';

      if (/<\/main>/i.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(/<\/main>/i, `${standaloneCertSection}\n    </main>`);
      }
      if (studentPortalMarkup) {
        if (/<body[^>]*\bclass=["'][^"']*["']/i.test(patchedHtml)) {
          patchedHtml = patchedHtml.replace(
            /<body([^>]*)\bclass=(["'])([^"']*)\2([^>]*)>/i,
            `<body$1class=$2$3 student-mode-active$2$4>\n${studentPortalMarkup}`,
          );
        } else {
          patchedHtml = patchedHtml.replace(
            /<body([^>]*)>/i,
            `<body$1 class="student-mode-active">\n${studentPortalMarkup}`,
          );
        }
      }

      const printStyle = `
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;1,600&display=swap" rel="stylesheet" />
<style>
  /* Self-contained archival certificate styles (zero dependency on Netlify's CSS subset) */
  .archival-shell {
    background: #FFFFFF;
    padding: 24px;
    border-radius: 18px;
    border: 1px solid rgba(182, 138, 53, 0.35);
    box-shadow: 0 12px 30px -10px rgba(15, 23, 42, 0.12);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }
  .archival-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 1px solid #E2E8F0;
    padding-bottom: 16px;
    margin-bottom: 20px;
  }
  .archival-toolbar-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .archival-toolbar-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: #0C3B2E;
    color: #FCD34D;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }
  .archival-toolbar-title h2 {
    margin: 0;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px;
    font-weight: 700;
    color: #0F172A;
  }
  .archival-toolbar-title p {
    margin: 2px 0 0;
    font-size: 12px;
    color: #64748B;
  }
  .archival-toolbar-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .archival-btn-secondary {
    background: #F1F5F9;
    color: #1E293B;
    border: 1px solid #CBD5E1;
    border-radius: 10px;
    padding: 9px 14px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .archival-btn-primary {
    background: #0C3B2E;
    color: #FEF3C7;
    border: 1px solid #092B21;
    border-radius: 10px;
    padding: 9px 16px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .archival-input-bar {
    background: #FAF7F0;
    border: 1px solid rgba(182, 138, 53, 0.45);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 12px;
    margin-bottom: 24px;
    font-size: 12px;
  }
  .archival-input-bar label {
    display: block;
    font-weight: 700;
    color: #0C3B2E;
    margin-bottom: 4px;
  }
  .archival-input-bar input {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid #CBD5E1;
    background: #FFFFFF;
    color: #0F172A;
    font-size: 12px;
  }
  .archival-certs-stack {
    display: flex;
    flex-direction: column;
    gap: 36px;
  }
  .standalone-cert-card {
    position: relative;
    border-radius: 2px;
    padding: 16px;
    background: radial-gradient(circle at 50% 35%, #FFFDF8 0%, #FAF5E8 62%, #F3EBD8 100%);
    border: 1px solid rgba(12, 59, 46, 0.25);
    box-shadow: 0 20px 50px -15px rgba(12, 59, 46, 0.22);
    font-family: 'Inter', system-ui, sans-serif;
    color: #1C1917;
  }
  .archival-cert-outer {
    border: 2.5px solid #0C3B2E;
    padding: 7px;
  }
  .archival-cert-inner {
    position: relative;
    border: 1px solid #B68A35;
    padding: 36px 44px 28px;
    overflow: hidden;
    text-align: center;
  }
  .archival-cert-hairline {
    pointer-events: none;
    position: absolute;
    inset: 8px;
    border: 1px solid rgba(12, 59, 46, 0.25);
  }
  .archival-school-name {
    font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.26em;
    text-transform: uppercase;
    color: #0C3B2E;
    margin: 6px 0 0;
  }
  .archival-cert-num {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: #6B6459;
    margin: 4px 0 0;
    font-variant-numeric: tabular-nums;
  }
  .archival-cert-title {
    font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
    font-size: clamp(24px, 3.6vw, 40px);
    font-weight: 700;
    letter-spacing: 0.11em;
    color: #092D23;
    margin: 10px 0 0;
    line-height: 1.15;
  }
  .archival-diamond-rule {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    max-width: 420px;
    margin: 8px auto;
  }
  .archival-rank-kicker {
    font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    margin: 4px 0 0;
  }
  .archival-dedication {
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-style: italic;
    font-size: 18px;
    color: #57534E;
    margin: 18px 0 6px;
  }
  .archival-student-box {
    display: inline-block;
    padding: 4px 36px 8px;
    border-bottom: 1px solid #B68A35;
  }
  .archival-student-name {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: clamp(24px, 3.4vw, 38px);
    font-weight: 700;
    letter-spacing: 0.03em;
    color: #141917;
    margin: 0;
    line-height: 1.15;
  }
  .archival-student-nis {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #6B6459;
    margin: 8px 0 0;
    font-variant-numeric: tabular-nums;
  }
  .archival-citation {
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 18px;
    line-height: 1.6;
    color: #292524;
    max-width: 680px;
    margin: 12px auto 0;
  }
  .archival-sig-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: end;
    gap: 20px;
    margin-top: 26px;
    font-size: 13px;
  }
  .archival-sig-box {
    position: relative;
    height: 92px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .archival-sig-name {
    display: inline-block;
    font-weight: 700;
    color: #141917;
    border-bottom: 1px solid rgba(41, 37, 36, 0.7);
    padding: 0 12px 2px;
    margin: 0;
  }
  .archival-sig-nip {
    font-size: 11px;
    color: #57534E;
    margin: 2px 0 0;
    font-variant-numeric: tabular-nums;
  }
  .archival-center-verify {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    text-align: center;
    gap: 5px;
    padding-bottom: 2px;
    user-select: none;
  }
  .archival-center-kicker {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #0C3B2E;
  }
  .archival-center-qr {
    padding: 5px;
    background: #FFFDF8;
    border: 1px solid rgba(182, 138, 53, 0.8);
    border-radius: 2px;
    box-shadow: 0 1px 2px rgba(12, 59, 46, 0.08);
  }
  .archival-center-qr img {
    width: 74px;
    height: 74px;
    display: block;
  }
  .archival-center-barcode {
    padding: 3px 6px;
    background: #FFFDF8;
    border: 1px solid rgba(12, 59, 46, 0.22);
    border-radius: 2px;
  }
  .archival-center-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #092D23;
    margin: 0;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .archival-center-caption {
    font-size: 8.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #6B6459;
    line-height: 1;
  }
  .archival-filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 18px;
  }
  .archival-filter-group {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px;
    background: #F1F5F9;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
  }
  .archival-filter-btn {
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #334155;
    background: transparent;
    border: none;
    cursor: pointer;
  }
  .archival-filter-btn.active {
    background: #0C3B2E;
    color: #FFFFFF;
  }
  .archival-print-note {
    font-size: 11px;
    color: #64748B;
  }
  .archival-manage-wrap {
    margin-top: 28px;
    padding-top: 20px;
    border-top: 1px solid #E2E8F0;
  }
  .archival-manage-title {
    margin: 0 0 12px;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 16px;
    font-weight: 700;
    color: #0F172A;
  }
  .archival-settings-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 14px;
    padding: 14px;
    margin-bottom: 14px;
    font-size: 12px;
  }
  .archival-settings-grid label {
    display: block;
    font-weight: 700;
    color: #334155;
    margin-bottom: 4px;
  }
  .archival-settings-grid input {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid #CBD5E1;
    background: #FFFFFF;
    color: #0F172A;
    font-size: 12px;
  }
  .archival-table-box {
    overflow-x: auto;
    border: 1px solid #E2E8F0;
    border-radius: 14px;
    background: #FFFFFF;
    margin-top: 14px;
  }
  .archival-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
  }
  .archival-table th {
    background: #F1F5F9;
    color: #334155;
    padding: 10px 12px;
    border-bottom: 1px solid #E2E8F0;
    font-weight: 700;
  }
  .archival-table td {
    padding: 9px 12px;
    border-bottom: 1px solid #E2E8F0;
    color: #0F172A;
  }
  @media (max-width: 720px) {
    .archival-cert-inner { padding: 26px 18px 20px; }
    .archival-sig-grid { grid-template-columns: 1fr; gap: 18px; }
    .archival-settings-grid { grid-template-columns: 1fr; }
  }
  @page cert-landscape { size: A4 landscape; margin: 8mm; }
  body.student-mode-active .archival-manage-wrap {
    display: none !important;
  }
  @media print {
    header, footer, .no-print, #student-login-gate, #student-session-bar { display: none !important; }
    #sec-sertifikat-top3 { page: cert-landscape; }
    .archival-shell { border: none !important; box-shadow: none !important; padding: 0 !important; }
    .standalone-cert-card {
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-shadow: none !important;
      width: 100% !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .standalone-cert-card:last-child { page-break-after: auto; break-after: auto; }
  }
</style>`;
      if (/<\/head>/i.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(/<\/head>/i, `${printStyle}\n</head>`);
      }

      const serializedSnapshot = serverSnapshot
        ? JSON.stringify({
            ctx: serverSnapshot.ctx,
            state: serverSnapshot.state,
            updatedAt: serverSnapshot.updatedAt,
          }).replace(/</g, '\\u003c')
        : 'null';
      const serializedSid = JSON.stringify(serverSnapshot ? serverSnapshot.sid : sidParam).replace(/</g, '\\u003c');
      const serializedStudentMode = options.studentMode ? 'true' : 'false';

      const bridgeScript = `
<script>
window.__MEDIA_SID__ = ${serializedSid};
window.__STUDENT_MODE__ = ${serializedStudentMode};
window.__SERVER_CERT_SNAPSHOT__ = ${serializedSnapshot};
window.__ACTIVE_STUDENT__ = null;
(function() {
  window.__realQuizAttempts = window.__realQuizAttempts || [];
  var syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('pai_cert_sync') : null;
  var rankFilter = 'all';

  function snapshotScores() {
    try {
      return typeof studentScoresDB !== 'undefined' && Array.isArray(studentScoresDB)
        ? studentScoresDB.map(function(item) {
            return {
              nama: String(item.nama || ''),
              nis: String(item.nis || ''),
              skor: Number(item.skor || 0),
              level: String(item.level || ''),
              time: String(item.time || '')
            };
          })
        : [];
    } catch (e) {
      return [];
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeImg(val) {
    return typeof val === 'string' && /^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(val.trim());
  }

  function formatNipDisplay(nip) {
    var cleaned = String(nip || '').trim();
    if (!cleaned || /^nip\\.?\\s*-?$/i.test(cleaned) || cleaned === '-') return '-';
    if (/^nip\\.?\\s+/i.test(cleaned)) {
      return 'NIP. ' + cleaned.replace(/^nip\\.?\\s+/i, '');
    }
    return 'NIP. ' + cleaned;
  }

  function readCertCtx() {
    var fallback = {
      schoolName: 'SD/MI Negeri',
      mapel: 'Pendidikan Agama Islam dan Budi Pekerti',
      kelas: 'Kelas 4',
      fase: 'Fase B',
      semester: '1',
      tahunPelajaran: '2026/2027',
      materiPokok: 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)',
      teacherName: 'Guru Mata Pelajaran',
      teacherNip: '-',
      headmasterName: 'Kepala Sekolah',
      headmasterNip: '-',
      kotaTanggal: '2026',
      headmasterSignature: '',
      schoolStamp: '',
      teacherSignature: '',
      signaturePlacements: null
    };
    var merged = Object.assign({}, fallback);
    try {
      var raw = window.localStorage.getItem('pai_media_cert_ctx');
      if (raw) {
        Object.assign(merged, JSON.parse(raw) || {});
      }
    } catch (e) {}
    if (window.__SERVER_CERT_SNAPSHOT__ && window.__SERVER_CERT_SNAPSHOT__.ctx) {
      Object.assign(merged, window.__SERVER_CERT_SNAPSHOT__.ctx);
    }
    return merged;
  }

  function readSavedCertState() {
    var serverSt = window.__SERVER_CERT_SNAPSHOT__ && window.__SERVER_CERT_SNAPSHOT__.state
      ? window.__SERVER_CERT_SNAPSHOT__.state
      : null;
    var localSt = null;
    try {
      var raw = window.localStorage.getItem('pai_media_cert_state');
      if (raw) localSt = JSON.parse(raw);
    } catch (e) {}
    if (serverSt && (!localSt || (serverSt.updatedAt && (!localSt.updatedAt || serverSt.updatedAt >= localSt.updatedAt)) || (Array.isArray(serverSt.entries) && serverSt.entries.length > 0 && (!Array.isArray(localSt.entries) || localSt.entries.length === 0)))) {
      return serverSt;
    }
    return localSt || serverSt;
  }

  function writeSyncedCertState(nextState) {
    nextState.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem('pai_media_cert_state', JSON.stringify(nextState));
    } catch (e) {}
    if (window.__SERVER_CERT_SNAPSHOT__) {
      window.__SERVER_CERT_SNAPSHOT__.state = nextState;
    }
    if (syncChannel) {
      try {
        syncChannel.postMessage({ type: 'CERT_STATE_SYNC', sid: window.__MEDIA_SID__ || '', state: nextState });
      } catch (e) {}
    }
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: 'MEDIA_CERT_STATE_SYNC', state: nextState }, window.location.origin);
      } catch (e) {}
    }
    if (window.__MEDIA_SID__ && !window.__STUDENT_MODE__) {
      try {
        fetch(window.location.origin + '/api/interactive-media-snapshot/' + encodeURIComponent(window.__MEDIA_SID__), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: nextState })
        }).catch(function() {});
      } catch (e) {}
    }
  }

  function fnv1aHex6(raw) {
    var hash = 0x811c9dc5;
    for (var i = 0; i < raw.length; i++) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    var hex = (hash >>> 0).toString(16).toUpperCase();
    while (hex.length < 8) hex = '0' + hex;
    return hex.slice(0, 6);
  }

  function buildVerifyCode(ctx, winner, rank, nomorSertifikat) {
    var scorePart = String(Math.round(Number(winner.skor) || 0));
    if (scorePart.length < 2) scorePart = '0' + scorePart;
    var seed = [
      String(ctx.schoolName || '').trim().toUpperCase(),
      String(winner.nama || '').trim().toUpperCase(),
      String(winner.nis || '').trim().toUpperCase(),
      String(rank),
      String(winner.skor),
      String(ctx.mapel || '').trim().toUpperCase(),
      String(ctx.kelas || '').trim().toUpperCase(),
      String(ctx.tahunPelajaran || '').trim(),
      String(nomorSertifikat || '').trim().toUpperCase()
    ].join('|');
    return 'ID-' + rank + '-' + scorePart + '-' + fnv1aHex6(seed);
  }

  function buildQrPayload(ctx, winner, rank, quizTitle, nomorSertifikat, code) {
    var semText = ctx.semester === '2' ? 'Semester 2 (Genap)' : 'Semester 1 (Ganjil)';
    var lines = [
      'VERIFIKASI IDENTITAS & SERTIFIKAT SISWA',
      'Kode: ' + code,
      'Nama: ' + winner.nama,
      'NIS/NISN: ' + (winner.nis ? winner.nis : '-'),
      'Peringkat: ' + rank + ' (Skor ' + winner.skor + ')',
      'Kuis: ' + quizTitle,
      'Mapel: ' + ctx.mapel + ' | ' + ctx.kelas + ' (' + semText + ')',
      'Tahun: ' + ctx.tahunPelajaran,
      'Sekolah: ' + ctx.schoolName
    ];
    if (nomorSertifikat) lines.push('No. Sertifikat: ' + nomorSertifikat);
    return lines.join('\\n');
  }

  var CODE39_MAP = {
    '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn',
    '4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw',
    '8':'wnnwnnwnn','9':'nnwwnnwnn','A':'wnnnnwnnw','B':'nnwnnwnnw',
    'C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn',
    'G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
    'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww',
    'O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn',
    'S':'nnwnnnwwn','T':'nnnnwnwwn','U':'wwnnnnnnw','V':'nwwnnnnnw',
    'W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn',
    '-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'
  };

  function buildCode39Svg(codeText) {
    var sanitized = '*' + String(codeText || '').toUpperCase().replace(/[^0-9A-Z\\-. ]/g, '-') + '*';
    var rects = '';
    var cursor = 0;
    var narrow = 1;
    var wide = 2.6;
    for (var c = 0; c < sanitized.length; c++) {
      var pat = CODE39_MAP[sanitized.charAt(c)] || CODE39_MAP['-'];
      for (var i = 0; i < pat.length; i++) {
        var w = pat.charAt(i) === 'w' ? wide : narrow;
        if (i % 2 === 0) {
          rects += '<rect x="' + cursor.toFixed(2) + '" y="0" width="' + w.toFixed(2) + '" height="18" fill="#092D23"/>';
        }
        cursor += w;
      }
      cursor += narrow;
    }
    return '<svg viewBox="0 0 ' + cursor.toFixed(2) + ' 18" preserveAspectRatio="none" style="width:136px;height:18px;display:block;">' + rects + '</svg>';
  }

  function buildCornerSvg(posStyle, scaleTransform) {
    return '<svg viewBox="0 0 96 96" aria-hidden="true" style="pointer-events:none;position:absolute;width:68px;height:68px;' + posStyle + ';transform:' + scaleTransform + '">' +
      '<path d="M4 4 L58 4 M4 4 L4 58" stroke="#0C3B2E" stroke-width="2.2" fill="none" stroke-linecap="square"/>' +
      '<path d="M11 11 L46 11 M11 11 L11 46" stroke="#B68A35" stroke-width="1.2" fill="none"/>' +
      '<path d="M11 26 C22 26 26 22 26 11" stroke="#B68A35" stroke-width="1.2" fill="none"/>' +
      '<path d="M16 38 C30 35 35 30 38 16" stroke="#0C3B2E" stroke-width="1" stroke-opacity="0.65" fill="none"/>' +
      '<circle cx="11" cy="11" r="2.6" fill="#B68A35"/>' +
      '<polygon points="28,18 32,22 28,26 24,22" fill="#B68A35" fill-opacity="0.85"/>' +
      '<circle cx="48" cy="11" r="1.6" fill="#0C3B2E"/>' +
      '<circle cx="11" cy="48" r="1.6" fill="#0C3B2E"/>' +
    '</svg>';
  }

  function buildRadialWatermarkSvg() {
    return '<svg viewBox="0 0 260 260" aria-hidden="true" style="pointer-events:none;position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:300px;height:300px;opacity:0.065;">' +
      '<circle cx="130" cy="130" r="118" fill="none" stroke="#0C3B2E" stroke-width="1.2"/>' +
      '<circle cx="130" cy="130" r="102" fill="none" stroke="#B68A35" stroke-width="1" stroke-dasharray="4 4"/>' +
      '<rect x="52" y="52" width="156" height="156" fill="none" stroke="#0C3B2E" stroke-width="1"/>' +
      '<rect x="52" y="52" width="156" height="156" transform="rotate(45 130 130)" fill="none" stroke="#B68A35" stroke-width="1"/>' +
      '<circle cx="130" cy="130" r="46" fill="none" stroke="#0C3B2E" stroke-width="0.9"/>' +
    '</svg>';
  }

  function buildCrestSvg() {
    return '<svg viewBox="0 0 120 48" aria-hidden="true" style="width:104px;height:42px;margin:0 auto;display:block;">' +
      '<path d="M14 27 C24 31, 36 28, 43 22 M18 21 C26 24, 35 22, 41 18" stroke="#B68A35" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<path d="M106 27 C96 31, 84 28, 77 22 M102 21 C94 24, 85 22, 79 18" stroke="#B68A35" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(60 22)">' +
        '<rect x="-10" y="-10" width="20" height="20" fill="#FCF9F2" stroke="#0C3B2E" stroke-width="1.4"/>' +
        '<rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" fill="none" stroke="#B68A35" stroke-width="1.4"/>' +
        '<circle cx="0" cy="0" r="4.5" fill="#0C3B2E"/>' +
        '<circle cx="0" cy="0" r="2" fill="#D4AF37"/>' +
      '</g>' +
    '</svg>';
  }

  function placementTransform(pl) {
    if (!pl) return 'translate(0px, 0px) scale(1)';
    var ox = Number(pl.offsetX || 0);
    var oy = Number(pl.offsetY || 0);
    var sc = Number(pl.scale || 100) / 100;
    return 'translate(' + ox + 'px, ' + oy + 'px) scale(' + sc + ')';
  }

  function getNormalizedState() {
    var ctx = readCertCtx();
    var savedState = readSavedCertState();
    var hasExplicitState = Boolean(savedState && Array.isArray(savedState.entries));
    var isPreviewSeed = savedState && typeof savedState.isPreviewSeed === 'boolean' ? savedState.isPreviewSeed : !hasExplicitState;
    var entries = hasExplicitState ? savedState.entries.map(function(item, idx) {
      return {
        id: String(item.id || ('st_' + idx)),
        nama: String(item.nama || '').trim(),
        nis: String(item.nis || '').trim(),
        skor: Math.max(0, Math.min(100, Number(item.skor || 0))),
        catatan: String(item.catatan || '')
      };
    }).filter(function(item) { return Boolean(item.nama); }) : [];

    var byName = {};
    var merged = [];
    function pushEntry(item) {
      if (!item || !item.nama) return;
      var clean = String(item.nama).trim();
      if (!clean) return;
      var key = clean.toLowerCase();
      var skor = Math.max(0, Math.min(100, Number(item.skor || 0)));
      var nis = String(item.nis || '').trim();
      if (byName[key]) {
        if (skor > byName[key].skor) byName[key].skor = skor;
        if (!byName[key].nis && nis) byName[key].nis = nis;
      } else {
        var obj = { id: item.id || ('st_' + Date.now() + '_' + merged.length), nama: clean, nis: nis, skor: skor, catatan: item.catatan || '' };
        byName[key] = obj;
        merged.push(obj);
      }
    }

    entries.forEach(pushEntry);
    if (!hasExplicitState) {
      snapshotScores().forEach(pushEntry);
    }

    if (isPreviewSeed && merged.length === 0) {
      [
        { id: 'preview_seed_1', nama: 'Ahmad Fauzan', nis: '', skor: 98, catatan: 'Contoh Pratinjau' },
        { id: 'preview_seed_2', nama: 'Siti Aisyah', nis: '', skor: 95, catatan: 'Contoh Pratinjau' },
        { id: 'preview_seed_3', nama: 'Muhammad Rizky', nis: '', skor: 90, catatan: 'Contoh Pratinjau' }
      ].forEach(pushEntry);
    }

    var quizTitle = (savedState && savedState.judulQuis ? String(savedState.judulQuis).trim() : '') || ('Kuis Evaluasi ' + (ctx.materiPokok || ctx.mapel));
    var tanggalTerbit = (savedState && savedState.tanggalTerbit ? String(savedState.tanggalTerbit).trim() : '') || ctx.kotaTanggal;
    var nomorAwal = savedState && savedState.nomorAwal ? String(savedState.nomorAwal).trim() : '';

    return {
      ctx: ctx,
      state: {
        kelas: ctx.kelas,
        semester: ctx.semester,
        mapel: ctx.mapel,
        tahunPelajaran: ctx.tahunPelajaran,
        judulQuis: quizTitle,
        tanggalTerbit: tanggalTerbit,
        nomorAwal: nomorAwal,
        isPreviewSeed: isPreviewSeed,
        entries: merged
      }
    };
  }

  function syncMetaInputs(st) {
    var jEl = document.getElementById('standalone-meta-judul');
    var tEl = document.getElementById('standalone-meta-tanggal');
    var nEl = document.getElementById('standalone-meta-nomor');
    if (jEl && document.activeElement !== jEl) jEl.value = st.judulQuis || '';
    if (tEl && document.activeElement !== tEl) tEl.value = st.tanggalTerbit || '';
    if (nEl && document.activeElement !== nEl) nEl.value = st.nomorAwal || '';
  }

  function renderScoresTable(sortedEntries) {
    var wrap = document.getElementById('standalone-scores-table-wrap');
    if (!wrap) return;
    if (sortedEntries.length === 0) {
      wrap.innerHTML = '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:18px;text-align:center;font-size:12px;color:#64748B;">Belum ada nilai kuis siswa.</div>';
      return;
    }
    var rowsHtml = sortedEntries.map(function(item, idx) {
      var rankNum = idx + 1;
      var isTop3 = rankNum <= 3;
      var statusText = isTop3 ? '<strong style="color:#0C3B2E;">Berhak Sertifikat Peringkat ' + rankNum + '</strong>' : '<span style="color:#94A3B8;">Peserta Kuis (Khusus Peringkat 1–3)</span>';
      return '<tr style="background:' + (isTop3 ? 'rgba(254,243,199,0.35)' : '#FFFFFF') + ';">' +
        '<td style="text-align:center;font-weight:700;">#' + rankNum + '</td>' +
        '<td style="font-weight:' + (isTop3 ? '700' : '500') + ';">' + escapeHtml(item.nama) + '</td>' +
        '<td style="color:#475569;">' + escapeHtml(item.nis || '-') + '</td>' +
        '<td style="text-align:center;"><input type="number" min="0" max="100" step="0.5" value="' + escapeHtml(item.skor) + '" data-entry-id="' + escapeHtml(item.id) + '" onchange="updateStandaloneEntryScoreEl(this)" style="width:72px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:6px;text-align:center;font-weight:700;"></td>' +
        '<td>' + statusText + '</td>' +
        '<td style="text-align:center;"><button type="button" data-entry-id="' + escapeHtml(item.id) + '" onclick="deleteStandaloneEntryEl(this)" style="background:none;border:none;color:#DC2626;cursor:pointer;font-weight:700;" title="Hapus"><i class="fa-solid fa-trash"></i></button></td>' +
      '</tr>';
    }).join('');
    wrap.innerHTML = '<div class="archival-table-box"><table class="archival-table"><thead><tr><th style="width:76px;text-align:center;">Peringkat</th><th>Nama Siswa</th><th style="width:120px;">NIS</th><th style="width:100px;text-align:center;">Nilai Kuis</th><th>Status Sertifikat</th><th style="width:64px;text-align:center;">Hapus</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
  }

  window.setStandaloneRankFilter = function(val) {
    rankFilter = val;
    var btns = document.querySelectorAll('#standalone-cert-filter-bar .archival-filter-btn');
    btns.forEach(function(btn) {
      var target = btn.getAttribute('data-rank-filter');
      if (String(val) === String(target)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    window.renderStandaloneTop3Certificates();
  };

  window.updateStandaloneMetaField = function(field, value) {
    var current = getNormalizedState().state;
    current[field] = String(value || '');
    writeSyncedCertState(current);
    window.renderStandaloneTop3Certificates();
  };

  window.updateStandaloneEntryScoreEl = function(el) {
    if (!el) return;
    window.updateStandaloneEntryScore(el.getAttribute('data-entry-id'), el.value);
  };

  window.deleteStandaloneEntryEl = function(el) {
    if (!el) return;
    window.deleteStandaloneEntry(el.getAttribute('data-entry-id'));
  };

  window.updateStandaloneEntryScore = function(entryId, rawValue) {
    var num = Number(rawValue);
    var skor = Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num * 100) / 100)) : 0;
    var current = getNormalizedState().state;
    current.isPreviewSeed = false;
    current.entries = current.entries.map(function(item) {
      return String(item.id) === String(entryId) ? Object.assign({}, item, { skor: skor }) : item;
    });
    writeSyncedCertState(current);
    window.renderStandaloneTop3Certificates();
  };

  window.deleteStandaloneEntry = function(entryId) {
    var current = getNormalizedState().state;
    current.isPreviewSeed = false;
    current.entries = current.entries.filter(function(item) {
      return String(item.id) !== String(entryId);
    });
    writeSyncedCertState(current);
    window.renderStandaloneTop3Certificates();
  };

  window.renderStandaloneTop3Certificates = function() {
    var container = document.getElementById('standalone-top3-certificates');
    if (!container) return;
    var data = getNormalizedState();
    var ctx = data.ctx;
    var st = data.state;

    syncMetaInputs(st);

    var sortedEntries = st.entries.slice().sort(function(a, b) { return b.skor - a.skor; });
    renderScoresTable(sortedEntries);
    var top3 = sortedEntries.slice(0, 3);

    if (top3.length === 0) {
      container.innerHTML = '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:32px;text-align:center;font-size:13px;color:#64748B;">Belum ada data penerima sertifikat. Tambahkan nilai kuis siswa pada formulir di bawah.</div>';
      return;
    }

    var quizTitle = st.judulQuis;
    var tanggalTerbit = st.tanggalTerbit;
    var nomorAwal = st.nomorAwal;

    var ranks = [
      { kicker: 'Peringkat 1 · Predikat Emas · Terbaik I', roman: 'I', inkColor: '#8C6214' },
      { kicker: 'Peringkat 2 · Predikat Perak · Terbaik II', roman: 'II', inkColor: '#475569' },
      { kicker: 'Peringkat 3 · Predikat Perunggu · Terbaik III', roman: 'III', inkColor: '#8B4513' }
    ];
    var semLabel = ctx.semester === '2' ? 'Semester 2 (Genap)' : 'Semester 1 (Ganjil)';
    var pl = ctx.signaturePlacements || {};

    var stampHtml = isSafeImg(ctx.schoolStamp)
      ? '<img src="' + ctx.schoolStamp + '" alt="Stempel" style="position:absolute;left:16px;top:4px;height:78px;width:78px;object-fit:contain;opacity:0.9;mix-blend-mode:multiply;transform-origin:center center;transform:' + placementTransform(pl.schoolStamp) + ';pointer-events:none;">'
      : '';
    var headSigHtml = isSafeImg(ctx.headmasterSignature)
      ? '<img src="' + ctx.headmasterSignature + '" alt="TTD Kepala Sekolah" style="position:relative;z-index:10;max-height:78px;max-width:155px;object-fit:contain;transform-origin:center center;transform:' + placementTransform(pl.headmasterSignature) + ';pointer-events:none;">'
      : '';
    var teachSigHtml = isSafeImg(ctx.teacherSignature)
      ? '<img src="' + ctx.teacherSignature + '" alt="TTD Guru" style="max-height:78px;max-width:155px;object-fit:contain;transform-origin:center center;transform:' + placementTransform(pl.teacherSignature) + ';pointer-events:none;">'
      : '';

    var cornersHtml =
      buildCornerSvg('top:12px;left:12px', '') +
      buildCornerSvg('top:12px;right:12px', 'scale(-1,1)') +
      buildCornerSvg('bottom:12px;left:12px', 'scale(1,-1)') +
      buildCornerSvg('bottom:12px;right:12px', 'scale(-1,-1)');

    container.innerHTML = top3.map(function(winner, idx) {
      var rankNum = idx + 1;
      if (rankFilter !== 'all' && Number(rankFilter) !== rankNum) {
        return '';
      }
      var cfg = ranks[idx];
      var nomorSertifikat = nomorAwal ? (nomorAwal + ' / Peringkat-' + rankNum) : '';
      var verifyCode = buildVerifyCode(ctx, winner, rankNum, nomorSertifikat);
      var qrPayload = buildQrPayload(ctx, winner, rankNum, quizTitle, nomorSertifikat, verifyCode);
      var qrUrl = window.location.origin + '/api/cert-qr?data=' + encodeURIComponent(qrPayload);

      return '<div class="standalone-cert-card">' +
        '<div class="archival-cert-outer">' +
          '<div class="archival-cert-inner">' +
            '<div class="archival-cert-hairline"></div>' +
            cornersHtml +
            buildRadialWatermarkSvg() +
            '<div style="position:relative;z-index:10;">' +
              buildCrestSvg() +
              '<p class="archival-school-name">' + escapeHtml(ctx.schoolName) + '</p>' +
              (nomorSertifikat ? '<p class="archival-cert-num">Nomor: ' + escapeHtml(nomorSertifikat) + '</p>' : '') +
              '<h3 class="archival-cert-title">SERTIFIKAT PENGHARGAAN</h3>' +
              '<div class="archival-diamond-rule">' +
                '<span style="height:1px;flex:1;background:linear-gradient(to right,transparent,#B68A35);"></span>' +
                '<span style="width:8px;height:8px;background:#B68A35;transform:rotate(45deg);display:inline-block;"></span>' +
                '<span style="height:1px;flex:1;background:linear-gradient(to left,transparent,#B68A35);"></span>' +
              '</div>' +
              '<p class="archival-rank-kicker" style="color:' + cfg.inkColor + ';">' + cfg.kicker + '</p>' +
              '<p class="archival-dedication">Dengan rasa hormat dan apresiasi setinggi-tingginya diberikan kepada:</p>' +
              '<div class="archival-student-box">' +
                '<p class="archival-student-name">' + escapeHtml(winner.nama) + '</p>' +
              '</div>' +
              (winner.nis ? '<p class="archival-student-nis">NIS / NISN : ' + escapeHtml(winner.nis) + '</p>' : '') +
              '<p class="archival-citation">Atas prestasi akademik gemilang dengan meraih <strong style="color:#0C3B2E;">Peringkat ' + rankNum + ' (Nilai Terbaik ' + cfg.roman + ')</strong> melalui perolehan skor <strong style="color:#092D23;border-bottom:1px solid #B68A35;padding:0 4px;">' + escapeHtml(winner.skor) + '</strong> pada <strong>' + escapeHtml(quizTitle) + '</strong>, mata pelajaran <strong>' + escapeHtml(ctx.mapel) + '</strong>, ' + escapeHtml(ctx.kelas) + ' (' + semLabel + ') Tahun Pelajaran ' + escapeHtml(ctx.tahunPelajaran) + '.</p>' +
              '<div class="archival-sig-grid">' +
                '<div style="text-align:center;">' +
                  '<p style="font-family:Cormorant Garamond,Georgia,serif;font-style:italic;font-size:14px;color:#57534E;margin:0;">Mengetahui,</p>' +
                  '<p style="font-weight:600;color:#1C1917;margin:2px 0 0;">Kepala ' + escapeHtml(ctx.schoolName) + '</p>' +
                  '<div class="archival-sig-box">' + stampHtml + headSigHtml + '</div>' +
                  '<p class="archival-sig-name">' + escapeHtml(ctx.headmasterName) + '</p>' +
                  '<p class="archival-sig-nip">' + escapeHtml(formatNipDisplay(ctx.headmasterNip)) + '</p>' +
                '</div>' +
                '<div class="archival-center-verify">' +
                  '<div class="archival-center-kicker"><i class="fa-solid fa-shield-halved" style="color:#B68A35;"></i><span>Verifikasi Identitas Siswa</span></div>' +
                  '<div class="archival-center-qr"><img src="' + qrUrl + '" alt="QR Verifikasi Identitas ' + escapeHtml(winner.nama) + '"></div>' +
                  '<div class="archival-center-barcode">' + buildCode39Svg(verifyCode) + '</div>' +
                  '<p class="archival-center-code">' + escapeHtml(verifyCode) + '</p>' +
                  '<span class="archival-center-caption">Pindai Cek Data Siswa</span>' +
                '</div>' +
                '<div style="text-align:center;">' +
                  '<p style="font-family:Cormorant Garamond,Georgia,serif;font-style:italic;font-size:14px;color:#57534E;margin:0;">' + escapeHtml(tanggalTerbit) + '</p>' +
                  '<p style="font-weight:600;color:#1C1917;margin:2px 0 0;">Guru Mata Pelajaran</p>' +
                  '<div class="archival-sig-box">' + teachSigHtml + '</div>' +
                  '<p class="archival-sig-name">' + escapeHtml(ctx.teacherName) + '</p>' +
                  '<p class="archival-sig-nip">' + escapeHtml(formatNipDisplay(ctx.teacherNip)) + '</p>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  window.switchSubTabFromEl = function(btn) {
    if (!btn) return;
    var tabId = btn.getAttribute('data-subtab');
    if (tabId && typeof window.switchSubTab === 'function') {
      window.switchSubTab(tabId);
    }
  };

  function resolveQuizCorrectIndex(pilihan, kunciJawaban) {
    if (!Array.isArray(pilihan) || pilihan.length === 0) return 0;
    var rawKey = String(kunciJawaban || '').trim();
    if (!rawKey) return 0;
    var upper = rawKey.toUpperCase();
    var letterMatch = upper.match(/^([A-E])(?:[.):\s]|$)/);
    if (letterMatch) {
      var idxByLetter = letterMatch[1].charCodeAt(0) - 65;
      if (idxByLetter >= 0 && idxByLetter < pilihan.length) return idxByLetter;
    }
    for (var i = 0; i < pilihan.length; i++) {
      var optClean = String(pilihan[i] || '').trim().toLowerCase();
      if (optClean === rawKey.toLowerCase() || optClean.indexOf(rawKey.toLowerCase()) >= 0) {
        return i;
      }
    }
    return 0;
  }

  var ASMAULHUSNA_DEFAULT = {
    tujuan: [
      'Menjelaskan arti Asmaulhusna Al-Malik, Al-Aziz, Al-Quddus, As-Salam, dan Al-Mu’min secara tepat.',
      'Melafalkan dan menghafalkan lima Asmaulhusna beserta artinya dengan fasih dan percaya diri.',
      'Membiasakan perilaku teladan Asmaulhusna: adil, percaya diri, menjaga kebersihan, cinta damai, dan menjaga rasa aman.'
    ],
    pemantik: [
      'Mengapa Allah Swt. disebut Al-Malik (Maha Raja) sementara manusia hanya dititipi kekuasaan sementara?',
      'Bagaimana cara kamu meneladani Asmaulhusna Al-Quddus dan As-Salam di lingkungan kelas dan rumah?'
    ],
    dalil: {
      sumber: 'Q.S. Al-A’raf / 7: 180',
      teksArab: 'وَلِلّٰهِ الْاَسْمَاۤءُ الْحُسْنٰى فَادْعُوْهُ بِهَاۖ وَذَرُوا الَّذِيْنَ يُلْحِدُوْنَ فِيْٓ اَسْمَاۤىِٕهٖۗ سَيُجْزَوْنَ مَا كَانُوْا يَعْمَلُوْنَ',
      transliterasi: 'Wa lillāhil-asmā’ul-ḥusnā fad‘ūhu bihā wa żarul-lażīna yulḥidūna fī asmā’ih(ī), sayujzauna mā kānū ya‘malūn(a).',
      terjemahan: 'Dan Allah memiliki Asmaulhusna (nama-nama yang terbaik), maka bermohonlah kepada-Nya dengan menyebut Asmaulhusna itu dan tinggalkanlah orang-orang yang menyalahartikan nama-nama-Nya.'
    },
    concepts: [
      {
        title: 'Al-Malik (المَلِكُ)',
        shortRight: 'Maha Raja / Penguasa Alam',
        badge: 'Alif Lam Qamariyah',
        desc: 'Allah Swt. adalah Maha Raja yang menguasai seluruh alam semesta secara mutlak. Manusia hanya diberi amanah sementara sehingga tidak boleh sombong.',
        detail: 'Teladan Nyata: Menjadi ketua kelompok atau pemimpin yang adil, rendah hati, dan bertanggung jawab.'
      },
      {
        title: 'Al-Aziz (العَزِيْزُ)',
        shortRight: 'Maha Mulia / Maha Perkasa',
        badge: 'Alif Lam Qamariyah',
        desc: 'Allah Swt. memiliki kemuliaan dan keperkasaan yang mutlak, tidak ada satu pun makhluk yang dapat menandingi kekuatan-Nya.',
        detail: 'Teladan Nyata: Sabar menahan amarah, teguh membela kebenaran, dan mandiri dalam kebaikan.'
      },
      {
        title: 'Al-Quddus (القُدُّوْسُ)',
        shortRight: 'Maha Suci dari Kekurangan',
        badge: 'Alif Lam Qamariyah',
        desc: 'Allah Swt. Maha Suci dari segala sifat cacat, cela, dan kekurangan. Allah mencintai kesucian lahir maupun batin.',
        detail: 'Teladan Nyata: Menjaga kebersihan badan, berwudu dengan sempurna, membuang sampah pada tempatnya, dan menjaga hati dari iri dengki.'
      },
      {
        title: 'As-Salam (السَّلَامُ)',
        shortRight: 'Maha Pemberi Keselamatan',
        badge: 'Alif Lam Syamsiyah',
        desc: 'Allah Swt. adalah sumber keselamatan, kesejahteraan, dan kedamaian bagi seluruh makhluk ciptaan-Nya.',
        detail: 'Teladan Nyata: Menebarkan salam, ramah kepada sesama, dan mendamaikan teman yang berselisih.'
      },
      {
        title: 'Al-Mu’min (المُؤْمِنُ)',
        shortRight: 'Maha Pemberi Rasa Aman',
        badge: 'Hamzah Sukun Tegas',
        desc: 'Allah Swt. memberikan rasa aman, tenteram, dan perlindungan kepada hamba-hamba-Nya yang beriman.',
        detail: 'Teladan Nyata: Bersikap jujur, menjaga barang titipan teman, dan menghindari perundungan di sekolah.'
      }
    ],
    implementasi: [
      'Menjadi pemimpin atau ketua kelompok yang adil, rendah hati, dan bertanggung jawab (teladan Al-Malik).',
      'Berani membela kebenaran, sabar menahan amarah, dan tidak mudah putus asa dalam belajar (teladan Al-Aziz).',
      'Membiasakan berwudu dengan sempurna, membuang sampah pada tempatnya, dan menjaga kebersihan kelas (teladan Al-Quddus).',
      'Menebarkan salam, ramah kepada sesama, dan mendamaikan teman yang berselisih (teladan As-Salam).',
      'Bersikap jujur, menjaga barang titipan teman, dan menghindari perundungan (teladan Al-Mu’min).'
    ],
    quiz: [
      {
        q: '1. Asmaulhusna "Al-Malik" mengandung arti bahwa Allah Swt. adalah ....',
        o: ['A. Maha Suci', 'B. Maha Raja / Penguasa seluruh alam', 'C. Maha Pemberi Rasa Aman', 'D. Maha Sejahtera'],
        a: 1,
        exp: 'Al-Malik berarti Allah Swt. Maha Raja yang menguasai serta mengatur seluruh alam semesta.'
      },
      {
        q: '2. Allah Swt. Maha Suci dari segala sifat kekurangan merupakan makna dari Asmaulhusna ....',
        o: ['A. Al-Quddus', 'B. Al-Aziz', 'C. Al-Mu’min', 'D. As-Salam'],
        a: 0,
        exp: 'Al-Quddus artinya Allah Swt. Maha Suci dari segala cacat dan kekurangan.'
      },
      {
        q: '3. Makna Asmaulhusna "Al-Aziz" adalah ....',
        o: ['A. Maha Penyayang', 'B. Maha Pemberi Keselamatan', 'C. Maha Mulia / Maha Perkasa', 'D. Maha Mengetahui'],
        a: 2,
        exp: 'Al-Aziz berarti Allah Swt. Maha Mulia dan Maha Perkasa atas segala sesuatu.'
      },
      {
        q: '4. Perilaku Ahmad yang selalu membuang sampah pada tempatnya dan menjaga kebersihan tempat wudu mencerminkan keteladanan sifat ....',
        o: ['A. Al-Malik', 'B. Al-Quddus', 'C. Al-Mu’min', 'D. Al-Aziz'],
        a: 1,
        exp: 'Menjaga kebersihan diri, kelas, dan tempat ibadah merupakan teladan sifat Al-Quddus (Maha Suci).'
      },
      {
        q: '5. Menyebarkan salam, tidak mengejek teman, dan mendamaikan teman yang berselisih adalah contoh meneladani ....',
        o: ['A. As-Salam', 'B. Al-Malik', 'C. Al-Quddus', 'D. Al-Khaliq'],
        a: 0,
        exp: 'As-Salam berarti Maha Pemberi Keselamatan dan Kedamaian, diteladani dengan sikap ramah dan cinta damai.'
      },
      {
        q: '6. Tidak mengejek, tidak merundung, serta menjaga barang titipan teman dengan amanah merupakan bukti meneladani sifat ....',
        o: ['A. Al-Malik', 'B. Al-Mu’min', 'C. Al-Aziz', 'D. Al-Quddus'],
        a: 1,
        exp: 'Al-Mu’min berarti Maha Pemberi Rasa Aman; murid yang meneladaninya menghadirkan rasa aman bagi sesama.'
      }
    ]
  };

  function parseConceptEntry(raw, idx, impList) {
    if (raw && typeof raw === 'object') {
      var titleObj = String(raw.istilah || raw.subJudul || ('Konsep ' + (idx + 1))).trim();
      var lafalObj = String(raw.lafal || '').trim();
      var descObj = String(raw.penjelasan || '').trim();
      var detailObj = String(raw.contoh || raw.contohKonkret || (impList && impList[idx]) || '').trim();
      return {
        title: lafalObj ? (titleObj + ' (' + lafalObj + ')') : titleObj,
        shortRight: descObj.slice(0, 52) + (descObj.length > 52 ? '...' : ''),
        badge: 'Konsep Kunci #' + (idx + 1),
        desc: descObj || 'Konsep penting dalam pembelajaran.',
        detail: detailObj ? ('Teladan / Penerapan: ' + detailObj) : 'Terapkan konsep ini secara jujur dan konsisten dalam keseharian.'
      };
    }
    var text = String(raw || '').trim();
    var colonPos = text.indexOf(':');
    var heading = colonPos > 0 && colonPos < 70 ? text.slice(0, colonPos).trim() : ('Konsep Kunci #' + (idx + 1));
    var body = colonPos > 0 && colonPos < 70 ? text.slice(colonPos + 1).trim() : text;
    var parenMatch = heading.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    var cleanTitle = parenMatch ? parenMatch[1].trim() : heading;
    var badgeText = parenMatch ? parenMatch[2].trim() : ('Konsep #' + (idx + 1));
    var impNote = (Array.isArray(impList) && impList[idx]) ? impList[idx] : '';
    return {
      title: cleanTitle,
      shortRight: body.slice(0, 52) + (body.length > 52 ? '...' : ''),
      badge: badgeText,
      desc: body,
      detail: impNote ? ('Teladan Nyata: ' + impNote) : 'Biasakan memahami lafaz dan mengamalkan nilainya dalam kehidupan sehari-hari.'
    };
  }

  function parseUraianEntry(raw, idx) {
    if (raw && typeof raw === 'object') {
      return {
        subJudul: String(raw.subJudul || ('Uraian Materi #' + (idx + 1))),
        penjelasan: String(raw.penjelasan || ''),
        contohKonkret: String(raw.contohKonkret || '')
      };
    }
    var txt = String(raw || '').trim();
    var colonPos = txt.indexOf(':');
    if (colonPos > 3 && colonPos < 55) {
      return {
        subJudul: txt.slice(0, colonPos).trim(),
        penjelasan: txt.slice(colonPos + 1).trim(),
        contohKonkret: ''
      };
    }
    return {
      subJudul: 'Pembahasan Bagian ' + (idx + 1),
      penjelasan: txt,
      contohKonkret: ''
    };
  }

  function buildConceptsForMedia(ctx) {
    var mod = ctx && ctx.module && typeof ctx.module === 'object' ? ctx.module : null;
    var titleLower = String((ctx && ctx.materiPokok) || '').toLowerCase();
    var mat = mod && mod.materi ? mod.materi : null;
    var impList = mat && Array.isArray(mat.implementasiKehidupan) ? mat.implementasiKehidupan : ASMAULHUSNA_DEFAULT.implementasi;

    if (titleLower.indexOf('asmaulhusna') >= 0 || titleLower.indexOf('al-malik') >= 0) {
      if (mat && Array.isArray(mat.tajwidAtauKonsepKunci) && mat.tajwidAtauKonsepKunci.length >= 5) {
        return mat.tajwidAtauKonsepKunci.map(function(item, i) {
          return parseConceptEntry(item, i, impList);
        });
      }
      return ASMAULHUSNA_DEFAULT.concepts.slice();
    }

    if (mat && Array.isArray(mat.tajwidAtauKonsepKunci) && mat.tajwidAtauKonsepKunci.length > 0) {
      return mat.tajwidAtauKonsepKunci.map(function(item, i) {
        return parseConceptEntry(item, i, impList);
      });
    }
    if (mat && Array.isArray(mat.uraianMendalam) && mat.uraianMendalam.length > 0) {
      return mat.uraianMendalam.map(function(item, i) {
        var u = parseUraianEntry(item, i);
        return {
          title: u.subJudul,
          shortRight: u.penjelasan.slice(0, 52) + (u.penjelasan.length > 52 ? '...' : ''),
          badge: 'Materi #' + (i + 1),
          desc: u.penjelasan,
          detail: (impList && impList[i]) ? ('Penerapan: ' + impList[i]) : (u.contohKonkret || 'Pelajari konsep ini dan diskusikan bersama teman.')
        };
      });
    }
    if (Array.isArray(impList) && impList.length > 0) {
      return impList.map(function(txt, i) {
        return parseConceptEntry(txt, i, []);
      });
    }
    return ASMAULHUSNA_DEFAULT.concepts.slice();
  }

  window.__MODULE_CONCEPTS__ = ASMAULHUSNA_DEFAULT.concepts.slice();
  window.__ACTIVE_GAME_PAIRS__ = [];
  window.__GAME_SELECTED_LEFT__ = null;
  window.__GAME_SELECTED_RIGHT__ = null;
  window.__GAME_SCORE__ = 0;

  window.exploreModuleConcept = function(idx) {
    try { if (typeof window.playSFX === 'function') window.playSFX('click'); } catch (e) {}
    var list = Array.isArray(window.__MODULE_CONCEPTS__) && window.__MODULE_CONCEPTS__.length > 0
      ? window.__MODULE_CONCEPTS__
      : ASMAULHUSNA_DEFAULT.concepts;
    var item = list[Number(idx)] || list[0];
    if (!item) return;
    var tagEl = document.getElementById('sim-region-tag');
    var nameEl = document.getElementById('sim-tokoh-name');
    var descEl = document.getElementById('sim-tokoh-desc');
    var detailEl = document.getElementById('sim-tokoh-detail');
    if (tagEl) tagEl.textContent = item.badge || 'Konsep Kunci';
    if (nameEl) nameEl.textContent = item.title || '';
    if (descEl) descEl.textContent = item.desc || '';
    if (detailEl) {
      detailEl.innerHTML = '<strong>Penerapan Nyata:</strong> ' + escapeHtml(item.detail || '');
    }
    var btns = document.querySelectorAll('#sec-simulasi .concept-sim-btn');
    btns.forEach(function(b) {
      if (Number(b.getAttribute('data-concept-idx')) === Number(idx)) {
        b.classList.add('ring-2', 'ring-purple-500', 'bg-purple-100');
      } else {
        b.classList.remove('ring-2', 'ring-purple-500', 'bg-purple-100');
      }
    });
  };
  window.exploreTokoh = function() {
    window.exploreModuleConcept(0);
  };

  function checkModuleGameMatch() {
    if (!window.__GAME_SELECTED_LEFT__ || !window.__GAME_SELECTED_RIGHT__) return;
    var lBtn = window.__GAME_SELECTED_LEFT__;
    var rBtn = window.__GAME_SELECTED_RIGHT__;
    var leftId = String(lBtn.getAttribute('data-pair-id') || '');
    var rightId = String(rBtn.getAttribute('data-pair-id') || '');
    var msgEl = document.getElementById('game-status-msg');
    var total = window.__ACTIVE_GAME_PAIRS__.length || 4;
    if (leftId && leftId === rightId) {
      try { if (typeof window.playSFX === 'function') window.playSFX('correct'); } catch (e) {}
      lBtn.disabled = true;
      rBtn.disabled = true;
      lBtn.className = 'w-full text-left bg-emerald-100 border-2 border-emerald-500 p-3 rounded-xl text-xs font-bold text-emerald-900 opacity-80';
      rBtn.className = 'w-full text-left bg-emerald-100 border-2 border-emerald-500 p-3 rounded-xl text-xs font-bold text-emerald-900 opacity-80';
      window.__GAME_SCORE__ += 1;
      var scoreEl = document.getElementById('game-score');
      if (scoreEl) scoreEl.textContent = window.__GAME_SCORE__ + ' / ' + total;
      if (msgEl) {
        msgEl.textContent = window.__GAME_SCORE__ >= total
          ? 'Hebat! Semua ' + total + ' pasangan konsep materi berhasil dicocokkan dengan tepat!'
          : 'Benar! Pasangan konsep dan makna cocok. Lanjutkan!';
      }
      if (window.__GAME_SCORE__ >= total && typeof window.confetti === 'function') {
        try { window.confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } }); } catch (e) {}
      }
    } else {
      try { if (typeof window.playSFX === 'function') window.playSFX('wrong'); } catch (e) {}
      lBtn.classList.remove('ring-2', 'ring-teal-500', 'bg-teal-200');
      rBtn.classList.remove('ring-2', 'ring-amber-500', 'bg-amber-200');
      if (msgEl) msgEl.textContent = 'Belum cocok! Coba baca kembali arti konsep di sebelah kiri dan kanan.';
    }
    window.__GAME_SELECTED_LEFT__ = null;
    window.__GAME_SELECTED_RIGHT__ = null;
  }

  window.onSelectGameLeftEl = function(btn) {
    if (!btn || btn.disabled) return;
    try { if (typeof window.playSFX === 'function') window.playSFX('click'); } catch (e) {}
    document.querySelectorAll('#game-left-list button:not(:disabled)').forEach(function(b) {
      b.classList.remove('ring-2', 'ring-teal-500', 'bg-teal-200');
    });
    btn.classList.add('ring-2', 'ring-teal-500', 'bg-teal-200');
    window.__GAME_SELECTED_LEFT__ = btn;
    checkModuleGameMatch();
  };

  window.onSelectGameRightEl = function(btn) {
    if (!btn || btn.disabled) return;
    try { if (typeof window.playSFX === 'function') window.playSFX('click'); } catch (e) {}
    document.querySelectorAll('#game-right-list button:not(:disabled)').forEach(function(b) {
      b.classList.remove('ring-2', 'ring-amber-500', 'bg-amber-200');
    });
    btn.classList.add('ring-2', 'ring-amber-500', 'bg-amber-200');
    window.__GAME_SELECTED_RIGHT__ = btn;
    checkModuleGameMatch();
  };

  window.initGame = function() {
    var leftList = document.getElementById('game-left-list');
    var rightList = document.getElementById('game-right-list');
    if (!leftList || !rightList) return;
    var concepts = Array.isArray(window.__MODULE_CONCEPTS__) && window.__MODULE_CONCEPTS__.length > 0
      ? window.__MODULE_CONCEPTS__
      : ASMAULHUSNA_DEFAULT.concepts;
    var pairs = concepts.slice(0, 5).map(function(c, i) {
      return {
        id: String(i + 1),
        left: c.title,
        right: c.shortRight || c.detail || c.desc
      };
    });
    window.__ACTIVE_GAME_PAIRS__ = pairs;
    window.__GAME_SELECTED_LEFT__ = null;
    window.__GAME_SELECTED_RIGHT__ = null;
    window.__GAME_SCORE__ = 0;

    var scoreEl = document.getElementById('game-score');
    if (scoreEl) scoreEl.textContent = '0 / ' + pairs.length;
    var msgEl = document.getElementById('game-status-msg');
    if (msgEl) msgEl.textContent = 'Klik 1 konsep di kolom kiri, lalu klik 1 makna yang tepat di kolom kanan.';

    var shuffledLeft = pairs.slice().sort(function() { return Math.random() - 0.5; });
    var shuffledRight = pairs.slice().sort(function() { return Math.random() - 0.5; });

    leftList.innerHTML = shuffledLeft.map(function(p) {
      return '<button type="button" data-pair-id="' + escapeHtml(p.id) + '" onclick="window.onSelectGameLeftEl(this)" class="w-full text-left bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 p-3 rounded-xl text-xs font-bold text-teal-900 transition bouncy-btn">' + escapeHtml(p.left) + '</button>';
    }).join('');
    rightList.innerHTML = shuffledRight.map(function(p) {
      return '<button type="button" data-pair-id="' + escapeHtml(p.id) + '" onclick="window.onSelectGameRightEl(this)" class="w-full text-left bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 p-3 rounded-xl text-xs font-semibold text-amber-900 transition bouncy-btn">' + escapeHtml(p.right) + '</button>';
    }).join('');
  };

  if (typeof window.switchSection === 'function') {
    var origSwitchSection = window.switchSection;
    window.switchSection = function(sectionId) {
      var r = origSwitchSection.apply(this, arguments);
      if (sectionId === 'games') {
        window.initGame();
      } else if (sectionId === 'simulasi') {
        window.exploreModuleConcept(0);
      }
      return r;
    };
  }

  function sanitizeUpstreamSeedData(ctx) {
    try {
      var legacyRegex = /(tokoh penyebar|wali songo|sunan kudus|malik al-saleh|samudera pasai|kelas x|sman 2 kuala mandor)/i;
      if (typeof studentScoresDB !== 'undefined' && Array.isArray(studentScoresDB)) {
        var isUpstreamDefault = studentScoresDB.length <= 2 && studentScoresDB.every(function(s) {
          return s && (s.nama === 'Shaka' || s.nama === 'Haflasea');
        });
        if (isUpstreamDefault) {
          studentScoresDB.length = 0;
          if (typeof updateRekapTableUI === 'function') updateRekapTableUI();
        }
      }
      if (typeof presensiDB !== 'undefined' && Array.isArray(presensiDB)) {
        var hasLegacyPres = presensiDB.some(function(p) {
          return p && (legacyRegex.test(String(p.ket || '')) || p.nama === 'Shaka' || p.nama === 'Haflasea');
        });
        if (hasLegacyPres && presensiDB.length <= 2) {
          presensiDB.length = 0;
          if (typeof renderPresensiTableUI === 'function') renderPresensiTableUI();
        }
      }
    } catch (e) {}
  }

  function hydrateMediaFromModule(ctx) {
    if (!ctx || typeof ctx !== 'object') return;
    try {
      var materiTitle = ctx.materiPokok || 'Teladan Mulia Asmaulhusna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min)';
      var mapelName = ctx.mapel || 'Pendidikan Agama Islam dan Budi Pekerti';
      var kelasLabel = ctx.kelas || 'Kelas 4';
      var semLabel = ctx.semester === '2' ? 'Semester 2 (Genap)' : 'Semester 1 (Ganjil)';
      var schoolLabel = ctx.schoolName || 'SD/MI Negeri';
      var teacherLabel = ctx.teacherName || 'Guru Mata Pelajaran';

      document.title = materiTitle + ' — ' + mapelName + ' (' + kelasLabel + ')';
      sanitizeUpstreamSeedData(ctx);

      // 1. Header bar
      var headerEl = document.querySelector('header');
      if (headerEl) {
        var h1Spans = headerEl.querySelectorAll('h1 span');
        if (h1Spans.length >= 1) h1Spans[0].textContent = mapelName;
        if (h1Spans.length >= 2) h1Spans[1].textContent = kelasLabel;
        var headerSub = headerEl.querySelector('p');
        if (headerSub) headerSub.textContent = schoolLabel + ' \u2022 ' + materiTitle;
      }

      // 2. Teacher profile card
      var teacherCard = document.getElementById('teacher-profile-card');
      if (teacherCard) {
        var badges = teacherCard.querySelectorAll('.flex-wrap span');
        if (badges.length >= 1) {
          badges[0].innerHTML = '<i class="fa-solid fa-chalkboard-user mr-1"></i> Guru Pengampu ' + escapeHtml(mapelName);
        }
        if (badges.length >= 2) {
          badges[1].textContent = schoolLabel;
        }
        var teacherH2 = teacherCard.querySelector('h2');
        if (teacherH2) teacherH2.textContent = teacherLabel;
        var teacherSub = teacherCard.querySelector('p');
        if (teacherSub) {
          teacherSub.textContent =
            'NIP: ' + (ctx.teacherNip || '-') +
            ' \u2022 ' + kelasLabel +
            ' (' + semLabel + ') \u2022 TA ' + (ctx.tahunPelajaran || '2026/2027') +
            (ctx.modelPembelajaran ? (' \u2022 Model: ' + ctx.modelPembelajaran) : '');
        }
        var teacherImg = document.getElementById('teacher-img-preview');
        if (teacherImg && String(teacherImg.src || '').indexOf('placehold.co') >= 0) {
          teacherImg.src = 'https://placehold.co/150x150/0c3b2e/ffffff?text=' + encodeURIComponent(teacherLabel.slice(0, 14));
        }
      }

      // 3. Home hero banner & all Home menu cards (erase Tokoh Penyebar Islam / Kelas X / Kesultanan)
      var secHome = document.getElementById('sec-home');
      if (secHome) {
        var heroBadge = secHome.querySelector('span');
        if (heroBadge) {
          heroBadge.innerHTML = '<i class="fa-solid fa-sparkles mr-1"></i> ' + escapeHtml(mapelName) + ' \u2022 ' + escapeHtml(kelasLabel);
        }
        var heroH2 = secHome.querySelector('h2');
        if (heroH2) heroH2.textContent = materiTitle;
        var heroP = secHome.querySelector('p');
        if (heroP) {
          var heroDesc = (ctx.module && ctx.module.pemahamanBermakna) || ctx.capaianPembelajaran || ('Materi Pokok: ' + materiTitle);
          heroP.textContent = heroDesc;
        }
        var cardMetaByTarget = {
          "switchSection('tujuan')": { title: 'Tujuan Belajar', desc: 'Target Kompetensi ' + kelasLabel },
          "switchSection('pemantik')": { title: 'Pertanyaan Pemantik', desc: 'Kartu Interaktif & Refleksi Awal' },
          "switchSection('materi')": { title: 'Materi Pelajaran', desc: materiTitle },
          "switchSection('simulasi')": { title: 'Eksplorasi Konsep', desc: 'Pendalaman Konsep & Penerapan' },
          "switchSection('kuis')": { title: 'Kuis Evaluasi', desc: '3 Level Soal + Sertifikat' },
          "switchSection('games')": { title: 'Mini Game Konsep', desc: 'Pasangkan Istilah & Makna Materi' }
        };
        secHome.querySelectorAll('[onclick]').forEach(function(cardEl) {
          var oc = String(cardEl.getAttribute('onclick') || '').trim();
          var meta = cardMetaByTarget[oc];
          if (!meta) return;
          var h3El = cardEl.querySelector('h3');
          var pEl = cardEl.querySelector('p');
          if (h3El) h3El.textContent = meta.title;
          if (pEl) pEl.textContent = meta.desc;
        });
      }

      var mod = ctx.module && typeof ctx.module === 'object' ? ctx.module : null;

      // 4. Tujuan & Alur Tujuan Pembelajaran (#sec-tujuan)
      var secTujuan = document.getElementById('sec-tujuan');
      if (secTujuan) {
        var tujuanSub = secTujuan.querySelector('p');
        if (tujuanSub) {
          tujuanSub.textContent = 'Capaian, Tujuan (TP) & Alur Tujuan Pembelajaran (ATP) ' + mapelName + ' \u2022 ' + kelasLabel + ' (' + schoolLabel + ')';
        }
        var splitLines = function(txt) {
          return String(txt || '').split(/\r?\n/).map(function(s) {
            return s.replace(/^\s*(?:\d+[.)]\s+|[-•*]\s+)/, '').trim();
          }).filter(Boolean);
        };
        var isAsmaulDefaultTopic = materiTitle.toLowerCase().indexOf('asmaulhusna') >= 0 && materiTitle.toLowerCase().indexOf('al-malik') >= 0;
        var inputTpLines = splitLines(ctx.tujuanPembelajaranInput);
        var tpList = mod && Array.isArray(mod.tujuanPembelajaran) && mod.tujuanPembelajaran.length > 0
          ? mod.tujuanPembelajaran
          : (inputTpLines.length > 0
              ? inputTpLines
              : (isAsmaulDefaultTopic
                  ? ASMAULHUSNA_DEFAULT.tujuan
                  : [
                      'Memahami konsep pokok dan makna utama materi "' + materiTitle + '" pada mapel ' + mapelName + '.',
                      'Membaca, melafalkan, dan mempraktikkan keterampilan inti terkait "' + materiTitle + '" dengan tepat.',
                      'Membiasakan nilai keteladanan dan penerapan "' + materiTitle + '" di ' + kelasLabel + ' maupun di rumah.'
                    ]));

        var inputAtpLines = splitLines(ctx.alurTujuanPembelajaranInput);
        var atpList = mod && Array.isArray(mod.alurTujuanPembelajaran) && mod.alurTujuanPembelajaran.length > 0
          ? mod.alurTujuanPembelajaran
          : (inputAtpLines.length > 0
              ? inputAtpLines
              : [
                  'Tahap 1 (Pemahaman Awal): Murid mengenal konsep inti dan istilah dasar pada materi "' + materiTitle + '".',
                  'Tahap 2 (Aplikasi Konsep): Murid berdiskusi, berlatih, dan mempraktikkan materi "' + materiTitle + '".',
                  'Tahap 3 (Refleksi & Evaluasi): Murid merefleksikan nilai kebaikan dan menuntaskan asesmen materi.'
                ]);

        var tujuanGrid = secTujuan.querySelector('.grid');
        if (tujuanGrid && tpList.length > 0) {
          var tpCardsHtml = tpList.map(function(tp, idx) {
            return '<div class="bg-emerald-50 p-4 rounded-2xl border-l-4 border-emerald-500 flex items-start gap-3">' +
              '<span class="bg-emerald-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">' + (idx + 1) + '</span>' +
              '<div>' +
                '<h4 class="font-bold text-emerald-900">Tujuan Pembelajaran ' + (idx + 1) + '</h4>' +
                '<p class="text-sm text-slate-600 mt-0.5">' + escapeHtml(tp) + '</p>' +
              '</div>' +
            '</div>';
          }).join('');
          if (atpList.length > 0) {
            tpCardsHtml += '<div class="bg-teal-50 p-4 rounded-2xl border-l-4 border-teal-600 flex items-start gap-3 md:col-span-2">' +
              '<span class="bg-teal-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0"><i class="fa-solid fa-route text-xs"></i></span>' +
              '<div class="w-full">' +
                '<h4 class="font-bold text-teal-950">Alur Tujuan Pembelajaran (ATP) — ' + escapeHtml(mapelName) + '</h4>' +
                '<ol class="list-decimal list-outside ml-4 text-sm text-slate-700 mt-1.5 space-y-1">' +
                  atpList.map(function(stage) {
                    return '<li>' + escapeHtml(stage) + '</li>';
                  }).join('') +
                '</ol>' +
              '</div>' +
            '</div>';
          }
          if (ctx.capaianPembelajaran) {
            tpCardsHtml += '<div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-amber-500 flex items-start gap-3 md:col-span-2">' +
              '<span class="bg-amber-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0"><i class="fa-solid fa-star text-xs"></i></span>' +
              '<div>' +
                '<h4 class="font-bold text-amber-900">Capaian Pembelajaran (' + escapeHtml(ctx.fase || kelasLabel) + ')</h4>' +
                '<p class="text-sm text-slate-700 mt-0.5">' + escapeHtml(ctx.capaianPembelajaran) + '</p>' +
              '</div>' +
            '</div>';
          }
          tujuanGrid.innerHTML = tpCardsHtml;
        }
      }

      // 5. Pertanyaan Pemantik (#sec-pemantik)
      var secPemantik = document.getElementById('sec-pemantik');
      if (secPemantik) {
        var pemantikList = (mod && Array.isArray(mod.pertanyaanPemantik) && mod.pertanyaanPemantik.length > 0)
          ? mod.pertanyaanPemantik
          : ASMAULHUSNA_DEFAULT.pemantik;
        var pemantikGrid = secPemantik.querySelector('.grid');
        if (pemantikGrid) {
          var cards = pemantikList.slice(0, 4).map(function(qText, idx) {
            var answerHint = (mod && mod.pemahamanBermakna) || ('Konsep utama yang dipelajari pada topik "' + materiTitle + '" menjadi jawaban bermakna untuk memahami pertanyaan ini.');
            var gradClass = idx % 2 === 0 ? 'from-amber-400 to-orange-500 border-amber-300' : 'from-emerald-500 to-teal-600 border-emerald-300';
            return '<div class="flip-card h-64 cursor-pointer" onclick="toggleFlip(this)">' +
              '<div class="flip-card-inner">' +
                '<div class="flip-card-front bg-gradient-to-br ' + gradClass + ' text-white p-6 flex flex-col justify-between shadow-bouncy border-2">' +
                  '<div class="flex justify-between items-center">' +
                    '<span class="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">Pemantik #' + (idx + 1) + '</span>' +
                    '<i class="fa-solid fa-rotate text-sm opacity-80"></i>' +
                  '</div>' +
                  '<h3 class="text-base md:text-lg font-bold leading-snug text-center">' + escapeHtml(qText) + '</h3>' +
                  '<p class="text-xs text-white/85 text-center">Klik kartu untuk melihat arah eksplorasi</p>' +
                '</div>' +
                '<div class="flip-card-back bg-slate-900 text-white p-6 flex flex-col justify-center items-center text-center border-2 border-amber-400">' +
                  '<span class="text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">Pemahaman Bermakna</span>' +
                  '<p class="text-xs md:text-sm text-slate-200 leading-relaxed">' + escapeHtml(answerHint) + '</p>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('');
          pemantikGrid.innerHTML = cards;
        }
      }

      // 6. Materi Inti (#sec-materi)
      var secMateri = document.getElementById('sec-materi');
      var conceptList = buildConceptsForMedia(ctx);
      window.__MODULE_CONCEPTS__ = conceptList;

      if (secMateri) {
        var materiBox = secMateri.querySelector('.bg-white');
        if (materiBox) {
          var matTitle = (mod && mod.materi && mod.materi.judulMateri) || materiTitle;
          var matHeaderTitle = materiBox.querySelector('h2');
          if (matHeaderTitle) matHeaderTitle.textContent = 'Materi Terpadu: ' + matTitle;
          var matHeaderSub = materiBox.querySelector('p');
          if (matHeaderSub) matHeaderSub.textContent = mapelName + ' \u2022 ' + kelasLabel + ' \u2022 Konten terhubung dengan Modul Ajar Guru';

          var tabDefs = [];
          var matObj = (mod && mod.materi) ? mod.materi : null;
          var dalilObj = (matObj && matObj.dalilNaqli) ? matObj.dalilNaqli : ASMAULHUSNA_DEFAULT.dalil;
          var dHtml = '';
          if (dalilObj && (dalilObj.teksArab || dalilObj.terjemahan || dalilObj.sumber)) {
            var latinText = dalilObj.latin || dalilObj.transliterasi || '';
            dHtml += '<div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-4 space-y-2">' +
              '<p class="text-xs font-bold uppercase tracking-wider text-emerald-700">' + escapeHtml(dalilObj.sumber || 'Dalil / Landasan Konsep') + '</p>' +
              (dalilObj.teksArab ? '<p class="text-2xl text-right font-serif leading-loose text-emerald-950" dir="rtl">' + escapeHtml(dalilObj.teksArab) + '</p>' : '') +
              (latinText ? '<p class="text-xs italic text-slate-600">' + escapeHtml(latinText) + '</p>' : '') +
              (dalilObj.terjemahan ? '<p class="text-sm font-medium text-slate-800">"' + escapeHtml(dalilObj.terjemahan) + '"</p>' : '') +
            '</div>';
          }
          if (conceptList.length > 0) {
            dHtml += '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
              conceptList.map(function(c) {
                return '<div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">' +
                  '<div class="flex items-center justify-between gap-2">' +
                    '<h4 class="font-bold text-emerald-900 text-sm">' + escapeHtml(c.title) + '</h4>' +
                    '<span class="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">' + escapeHtml(c.badge) + '</span>' +
                  '</div>' +
                  '<p class="text-xs text-slate-700 leading-relaxed">' + escapeHtml(c.desc) + '</p>' +
                  (c.detail ? '<p class="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg mt-1">' + escapeHtml(c.detail) + '</p>' : '') +
                '</div>';
              }).join('') +
            '</div>';
          }
          var lowMapel = String(mapelName || '').toLowerCase();
          var tab1Label = lowMapel.indexOf('bahasa arab') >= 0
            ? '1. Hiwar / Qira\u2019ah & Mufradat'
            : lowMapel.indexOf('fikih') >= 0
              ? '1. Dalil & Kaidah Fikih'
              : (lowMapel.indexOf('sejarah') >= 0 || lowMapel.indexOf('ski') >= 0)
                ? '1. Riwayat & Kronologi SKI'
                : lowMapel.indexOf('akidah') >= 0
                  ? '1. Dalil & Konsep Akidah'
                  : (lowMapel.indexOf('qur') >= 0 || lowMapel.indexOf('hadis') >= 0)
                    ? '1. Ayat/Hadis & Tajwid'
                    : '1. Dalil & Konsep Kunci';
          var impTabSuffix = lowMapel.indexOf('bahasa arab') >= 0
            ? 'Pembiasaan Bahasa'
            : lowMapel.indexOf('fikih') >= 0
              ? 'Pembiasaan Ibadah'
              : (lowMapel.indexOf('sejarah') >= 0 || lowMapel.indexOf('ski') >= 0)
                ? 'Ibrah & Keteladanan'
                : lowMapel.indexOf('akidah') >= 0
                  ? 'Implementasi Adab'
                  : (lowMapel.indexOf('qur') >= 0 || lowMapel.indexOf('hadis') >= 0)
                    ? 'Pengamalan Ayat/Hadis'
                    : 'Implementasi Sikap';
          if (dHtml) {
            tabDefs.push({ id: 'materi-1', label: tab1Label, html: dHtml });
          }

          if (matObj && Array.isArray(matObj.uraianMendalam) && matObj.uraianMendalam.length > 0) {
            var uHtml = '<div class="space-y-4">' +
              matObj.uraianMendalam.map(function(rawU, idx) {
                var u = parseUraianEntry(rawU, idx);
                return '<div class="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">' +
                  '<h4 class="font-bold text-base text-emerald-900">' + (idx + 1) + '. ' + escapeHtml(u.subJudul) + '</h4>' +
                  '<p class="text-sm text-slate-700 leading-relaxed">' + escapeHtml(u.penjelasan) + '</p>' +
                  (u.contohKonkret ? '<div class="bg-white border border-emerald-200 rounded-xl p-3 text-xs text-slate-700"><strong class="text-emerald-800">Contoh Kontekstual:</strong> ' + escapeHtml(u.contohKonkret) + '</div>' : '') +
                '</div>';
              }).join('') +
            '</div>';
            tabDefs.push({ id: 'materi-' + (tabDefs.length + 1), label: (tabDefs.length + 1) + '. Uraian Materi', html: uHtml });
          }

          var impItems = (matObj && Array.isArray(matObj.implementasiKehidupan) && matObj.implementasiKehidupan.length > 0)
            ? matObj.implementasiKehidupan
            : ASMAULHUSNA_DEFAULT.implementasi;
          if (impItems.length > 0) {
            var impHtml = '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
              impItems.map(function(item, idx) {
                return '<div class="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex items-start gap-3">' +
                  '<span class="bg-teal-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold text-xs shrink-0">' + (idx + 1) + '</span>' +
                  '<p class="text-sm text-slate-700 leading-relaxed">' + escapeHtml(item) + '</p>' +
                '</div>';
              }).join('') +
            '</div>';
            tabDefs.push({ id: 'materi-' + (tabDefs.length + 1), label: (tabDefs.length + 1) + '. ' + impTabSuffix, html: impHtml });
          }

          if (mod && Array.isArray(mod.pertemuanList) && mod.pertemuanList.length > 0) {
            mod.pertemuanList.forEach(function(p, pIdx) {
              var num = p.pertemuanKe || (pIdx + 1);
              var pHtml = '<div class="space-y-4">' +
                '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-4">' +
                  '<p class="text-xs font-bold uppercase text-amber-800">Pertemuan ke-' + num + (p.alokasiWaktu ? (' \u2022 ' + escapeHtml(p.alokasiWaktu)) : '') + '</p>' +
                  '<h4 class="font-bold text-lg text-slate-900 mt-0.5">' + escapeHtml(p.judulPertemuan || materiTitle) + '</h4>' +
                  (p.tujuanKhusus ? '<p class="text-xs text-slate-700 mt-1">Target Pertemuan: ' + escapeHtml(p.tujuanKhusus) + '</p>' : '') +
                '</div>' +
                '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">' +
                  '<div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1.5">' +
                    '<h5 class="font-bold text-emerald-900">1. Tahap Memahami</h5>' +
                    '<ul class="list-disc pl-4 space-y-1 text-slate-700">' + (p.memahami || []).map(function(x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') + '</ul>' +
                  '</div>' +
                  '<div class="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-1.5">' +
                    '<h5 class="font-bold text-sky-900">2. Tahap Mengaplikasikan</h5>' +
                    '<ul class="list-disc pl-4 space-y-1 text-slate-700">' + (p.mengaplikasikan || []).map(function(x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') + '</ul>' +
                  '</div>' +
                  '<div class="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-1.5">' +
                    '<h5 class="font-bold text-amber-900">3. Tahap Refleksi</h5>' +
                    '<ul class="list-disc pl-4 space-y-1 text-slate-700">' + (p.refleksiInti || []).map(function(x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') + '</ul>' +
                  '</div>' +
                '</div>' +
              '</div>';
              tabDefs.push({ id: 'materi-' + (tabDefs.length + 1), label: 'Pertemuan ' + num, html: pHtml });
            });
          }

          if (tabDefs.length > 0) {
            var oldBtnBar = materiBox.querySelector('.border-b-2');
            if (oldBtnBar) {
              oldBtnBar.innerHTML = tabDefs.map(function(tab, idx) {
                var activeCls = idx === 0
                  ? 'subtab-btn bg-emerald-500 text-white font-bold px-3 py-2 rounded-xl text-xs md:text-sm transition'
                  : 'subtab-btn bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold px-3 py-2 rounded-xl text-xs md:text-sm transition';
                return '<button type="button" id="tab-btn-' + tab.id + '" data-subtab="' + tab.id + '" onclick="window.switchSubTabFromEl(this)" class="' + activeCls + '">' + escapeHtml(tab.label) + '</button>';
              }).join('');
            }
            var oldPanels = materiBox.querySelectorAll('.subtab-content');
            oldPanels.forEach(function(el) { el.remove(); });
            var panelsWrap = document.createElement('div');
            panelsWrap.className = 'mt-5';
            panelsWrap.innerHTML = tabDefs.map(function(tab, idx) {
              return '<div id="subtab-' + tab.id + '" class="subtab-content' + (idx === 0 ? '' : ' hidden') + '">' + tab.html + '</div>';
            }).join('');
            materiBox.appendChild(panelsWrap);
            if (typeof window.switchSubTab === 'function') {
              window.switchSubTab(tabDefs[0].id);
            }
          }
        }
      }

      // 6b. Eksplorasi Konsep (#sec-simulasi) — replace hardcoded "Tokoh Penyebar Islam / Sumatra / Wali Songo"
      var secSim = document.getElementById('sec-simulasi');
      if (secSim) {
        var simTitle = secSim.querySelector('h2');
        if (simTitle) simTitle.textContent = 'Eksplorasi Konsep: ' + materiTitle;
        var simSub = secSim.querySelector('p');
        if (simSub) simSub.textContent = 'Klik setiap konsep kunci di sebelah kiri untuk mempelajari makna dan keteladanan nyatanya!';
        var simButtonsWrap = secSim.querySelector('.bg-purple-50');
        if (simButtonsWrap) {
          var iconColors = ['text-emerald-600', 'text-amber-600', 'text-sky-600', 'text-rose-600', 'text-purple-600'];
          simButtonsWrap.innerHTML =
            '<h3 class="font-bold text-purple-900 text-sm">Pilih Konsep Kunci Materi:</h3>' +
            conceptList.map(function(c, i) {
              var ic = iconColors[i % iconColors.length];
              return '<button type="button" data-concept-idx="' + i + '" onclick="window.exploreModuleConcept(' + i + ')" class="concept-sim-btn w-full text-left bg-white hover:bg-purple-100 p-3 rounded-xl border border-purple-300 text-xs font-bold text-purple-900 flex items-center gap-2 bouncy-btn">' +
                '<i class="fa-solid fa-sparkles ' + ic + '"></i> ' + escapeHtml(c.title) +
              '</button>';
            }).join('');
        }
        var simRightHeader = secSim.querySelector('.bg-slate-900 .border-b span:last-child');
        if (simRightHeader) simRightHeader.textContent = 'Pendalaman Materi ' + kelasLabel;
        window.exploreModuleConcept(0);
      }

      // 6c. Mini Game Konsep (#sec-games)
      var gameTitleEl = document.getElementById('game-section-title');
      if (gameTitleEl) gameTitleEl.textContent = 'Mini Game: Pasangkan Konsep ' + materiTitle;
      window.initGame();

      // 7. Quiz Bank (#sec-kuis) — ALWAYS overwrite upstream Wali Songo quizBank!
      var secKuis = document.getElementById('sec-kuis');
      if (secKuis) {
        var kuisSub = secKuis.querySelector('p');
        if (kuisSub) kuisSub.textContent = 'Uji Pemahaman ' + materiTitle + ' (3 Level Kesulitan + Sertifikat)';
      }
      var startScreen = document.getElementById('kuis-start-screen');
      if (startScreen) {
        var qLabel = startScreen.querySelector('label');
        if (qLabel) qLabel.textContent = 'Masukkan Nama Siswa ' + kelasLabel + ' (Untuk Sertifikat):';
        var qInput = document.getElementById('quiz-student-name');
        if (qInput) qInput.setAttribute('placeholder', 'Ketik nama lengkap siswa...');
        var levelSubs = startScreen.querySelectorAll('button div:nth-child(3)');
        var customLevelDescs = ['Pemahaman Konsep Dasar', 'Aplikasi & Sikap Sehari-hari', 'Analisis & Pemecahan Masalah'];
        levelSubs.forEach(function(el, i) {
          if (customLevelDescs[i]) el.textContent = customLevelDescs[i];
        });
      }

      if (typeof quizBank !== 'undefined') {
        var mappedQuestions = [];
        if (mod && Array.isArray(mod.soalPilihanGanda) && mod.soalPilihanGanda.length > 0) {
          mappedQuestions = mod.soalPilihanGanda.map(function(q, idx) {
            var qText = String(q.pertanyaan || '').trim();
            var opts = Array.isArray(q.pilihan) ? q.pilihan.slice(0, 5) : [];
            var ansIdx = resolveQuizCorrectIndex(opts, q.kunciJawaban);
            return {
              q: (idx + 1) + '. ' + qText.replace(/^\\d+\\.\\s*/, ''),
              o: opts,
              a: ansIdx,
              exp: q.pembahasan || ('Jawaban yang benar sesuai materi ' + materiTitle + '.')
            };
          }).filter(function(item) { return item.q && item.o.length >= 2; });
        }
        if (mappedQuestions.length === 0) {
          mappedQuestions = ASMAULHUSNA_DEFAULT.quiz.slice();
        }
        if (mappedQuestions.length >= 9) {
          var perBucket = Math.ceil(mappedQuestions.length / 3);
          quizBank.mudah = mappedQuestions.slice(0, Math.min(15, perBucket));
          quizBank.sedang = mappedQuestions.slice(perBucket, Math.min(perBucket + 15, perBucket * 2));
          quizBank.sulit = mappedQuestions.slice(perBucket * 2, Math.min(mappedQuestions.length, perBucket * 2 + 15));
        } else {
          quizBank.mudah = mappedQuestions.slice();
          quizBank.sedang = mappedQuestions.slice();
          quizBank.sulit = mappedQuestions.slice();
        }
      }

      var resultScreen = document.getElementById('kuis-result-screen');
      if (resultScreen) {
        var resultSub = resultScreen.querySelector('.tracking-widest');
        if (resultSub) {
          resultSub.textContent = 'Media Pembelajaran ' + mapelName + ' \u2022 ' + materiTitle;
        }
      }

      // 8. Presensi & Kesimpulan & Refleksi & Footer
      var secPresensi = document.getElementById('sec-presensi');
      if (secPresensi) {
        var presSub = secPresensi.querySelector('p');
        if (presSub) {
          presSub.textContent = 'Tanggal Otomatis & Sistem Persetujuan Guru (' + teacherLabel + ' \u2022 ' + kelasLabel + ')';
        }
        secPresensi.querySelectorAll('h3').forEach(function(h3El) {
          if (/Presensi Kelas/i.test(h3El.textContent || '')) {
            h3El.innerHTML = '<i class="fa-solid fa-table-list text-emerald-600 mr-1"></i> Log Rekap Presensi ' + escapeHtml(kelasLabel);
          }
        });
        var presNamaInp = document.getElementById('pres-nama');
        if (presNamaInp) presNamaInp.setAttribute('placeholder', 'Ketik nama lengkap siswa...');
        var presKetInp = document.getElementById('pres-ket');
        if (presKetInp) presKetInp.setAttribute('placeholder', 'Contoh: Siap belajar ' + materiTitle);
      }

      var secKesimpulan = document.getElementById('sec-kesimpulan');
      if (secKesimpulan) {
        var kesSub = secKesimpulan.querySelector('p');
        if (kesSub) kesSub.textContent = 'Intisari ' + materiTitle + ' (' + mapelName + ')';
        var kesGrid = secKesimpulan.querySelector('.grid');
        if (kesGrid) {
          var cardsKes = [];
          var pemMakna = (mod && mod.pemahamanBermakna) || ('Memahami dan mengamalkan nilai ' + materiTitle + ' dalam kehidupan sehari-hari.');
          cardsKes.push({ title: 'Pemahaman Bermakna', body: pemMakna, cls: 'bg-indigo-50 border-indigo-200', titleCls: 'text-indigo-900' });
          var kesImp = (mod && mod.materi && Array.isArray(mod.materi.implementasiKehidupan) && mod.materi.implementasiKehidupan.length > 0)
            ? mod.materi.implementasiKehidupan
            : ASMAULHUSNA_DEFAULT.implementasi;
          kesImp.slice(0, 3).forEach(function(imp, idx) {
            cardsKes.push({
              title: 'Poin Teladan #' + (idx + 1),
              body: imp,
              cls: idx % 2 === 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200',
              titleCls: idx % 2 === 0 ? 'text-emerald-900' : 'text-amber-900'
            });
          });
          kesGrid.innerHTML = cardsKes.map(function(c) {
            return '<div class="' + c.cls + ' p-4 rounded-2xl border space-y-1">' +
              '<h4 class="font-bold ' + c.titleCls + ' flex items-center gap-2"><i class="fa-solid fa-check"></i> ' + escapeHtml(c.title) + '</h4>' +
              '<p class="text-xs text-slate-700 leading-relaxed">' + escapeHtml(c.body) + '</p>' +
            '</div>';
          }).join('');
        }
      }

      var secRefleksi = document.getElementById('sec-refleksi');
      if (secRefleksi) {
        var refH2 = secRefleksi.querySelector('h2');
        if (refH2) refH2.textContent = 'Papan Refleksi Digital Siswa ' + kelasLabel;
        var refSub = secRefleksi.querySelector('p');
        if (refSub) {
          if (mod && Array.isArray(mod.refleksiSiswa) && mod.refleksiSiswa.length > 0) {
            refSub.textContent = 'Pertanyaan Pemandu: ' + mod.refleksiSiswa.slice(0, 2).join(' | ');
          } else {
            refSub.textContent = 'Tuliskan pemahaman terbaik dan komitmen akhlak muliamu pada materi ' + materiTitle + '!';
          }
        }
        var refNamaInp = document.getElementById('ref-nama');
        if (refNamaInp) refNamaInp.setAttribute('placeholder', 'Ketik nama lengkap siswa...');
        var refKesan = document.getElementById('ref-kesan');
        if (refKesan) {
          refKesan.innerHTML =
            '<option value="\uD83C\uDF1F Senang &amp; Paham Materi">🌟 Senang &amp; Paham Materi</option>' +
            '<option value="\uD83D\uDCA1 Terinspirasi Mengamalkan Kebaikan">💡 Terinspirasi Mengamalkan Kebaikan</option>' +
            '<option value="\uD83E\uDD32 Siap Meneladani Sifat Mulia">🤲 Siap Meneladani Sifat Mulia</option>' +
            '<option value="\uD83E\uDD1D Semangat Berbuat Baik &amp; Damai">🤝 Semangat Berbuat Baik &amp; Damai</option>';
        }
        var refPesanInp = document.getElementById('ref-pesan');
        if (refPesanInp) {
          refPesanInp.setAttribute('placeholder', 'Contoh: Saya akan meneladani sifat As-Salam dan Al-Quddus dengan menjaga lisan serta kebersihan kelas...');
        }
        secRefleksi.querySelectorAll('span').forEach(function(spEl) {
          if (/Papan Sticky Notes/i.test(spEl.textContent || '')) {
            spEl.innerHTML = '<i class="fa-solid fa-thumbtack mr-1"></i> Papan Sticky Notes ' + escapeHtml(kelasLabel);
          }
        });
        var stickyWall = document.getElementById('sticky-wall');
        if (stickyWall && /sunan kudus|wali songo|malik al-saleh/i.test(stickyWall.innerHTML)) {
          stickyWall.innerHTML =
            '<div class="bg-amber-200 p-4 rounded-2xl shadow-md border border-amber-300 transform -rotate-1 hover:rotate-0 transition">' +
              '<div class="flex justify-between items-start mb-2">' +
                '<strong class="font-bold text-slate-800 text-sm">Catatan Refleksi #1</strong>' +
                '<span class="text-[10px] bg-white/60 px-2 py-0.5 rounded-full font-semibold">🤲 Siap Meneladani</span>' +
              '</div>' +
              '<p class="text-xs text-slate-700 italic">"Saya belajar bahwa ' + escapeHtml(materiTitle) + ' mengajarkan kita untuk bersikap santun, menjaga kebersihan, dan memberi rasa aman kepada teman."</p>' +
            '</div>' +
            '<div class="bg-sky-200 p-4 rounded-2xl shadow-md border border-sky-300 transform rotate-2 hover:rotate-0 transition">' +
              '<div class="flex justify-between items-start mb-2">' +
                '<strong class="font-bold text-slate-800 text-sm">Catatan Refleksi #2</strong>' +
                '<span class="text-[10px] bg-white/60 px-2 py-0.5 rounded-full font-semibold">💡 Komitmen Baik</span>' +
              '</div>' +
              '<p class="text-xs text-slate-700 italic">"Mulai hari ini saya ingin membiasakan akhlak mulia di rumah dan di sekolah bersama teman-teman ' + escapeHtml(kelasLabel) + '."</p>' +
            '</div>';
        }
      }

      var footerEl = document.querySelector('footer');
      if (footerEl) {
        var footDivs = footerEl.querySelectorAll('.max-w-7xl > div');
        if (footDivs.length >= 1) {
          footDivs[0].textContent = 'Media Pembelajaran Interaktif ' + mapelName + ' \u2022 ' + kelasLabel + ' ' + schoolLabel;
        }
        if (footDivs.length >= 2) {
          footDivs[1].innerHTML = 'Guru Pengampu: <span class="text-emerald-400 font-bold">' + escapeHtml(teacherLabel) + '</span> &copy; 2026';
        }
      }

      // 9. Attendance Student Roster <datalist> attached to name inputs
      var roster = Array.isArray(ctx.attendanceStudents) ? ctx.attendanceStudents : [];
      var datalistEl = document.getElementById('module-student-roster');
      if (!datalistEl) {
        datalistEl = document.createElement('datalist');
        datalistEl.id = 'module-student-roster';
        document.body.appendChild(datalistEl);
      }
      datalistEl.innerHTML = roster.map(function(st) {
        var label = st.nis ? (st.nama + ' (NIS: ' + st.nis + ')') : st.nama;
        return '<option value="' + escapeHtml(st.nama) + '">' + escapeHtml(label) + '</option>';
      }).join('');

      ['quiz-student-name', 'pres-nama', 'ref-nama', 'standalone-cert-nama'].forEach(function(inputId) {
        var inp = document.getElementById(inputId);
        if (inp) inp.setAttribute('list', 'module-student-roster');
      });

      var certNamaInp = document.getElementById('standalone-cert-nama');
      var certNisInp = document.getElementById('standalone-cert-nis');
      if (certNamaInp && certNisInp && !certNamaInp.dataset.rosterWired) {
        certNamaInp.dataset.rosterWired = '1';
        certNamaInp.addEventListener('input', function() {
          var currentCtx = readCertCtx();
          var list = Array.isArray(currentCtx.attendanceStudents) ? currentCtx.attendanceStudents : [];
          var q = String(certNamaInp.value || '').trim().toLowerCase();
          var matched = list.find(function(s) { return String(s.nama || '').trim().toLowerCase() === q; });
          if (matched && matched.nis) {
            certNisInp.value = matched.nis;
          }
        });
      }
    } catch (e) {}
  }

  window.addStandaloneQuizScore = function() {
    var namaEl = document.getElementById('standalone-cert-nama');
    var nisEl = document.getElementById('standalone-cert-nis');
    var skorEl = document.getElementById('standalone-cert-skor');
    if (!namaEl || !skorEl) return;
    var nama = String(namaEl.value || '').trim();
    var nis = nisEl ? String(nisEl.value || '').trim() : '';
    var skor = Math.max(0, Math.min(100, Number(skorEl.value || 0)));
    if (!nama) return;
    if (typeof studentScoresDB !== 'undefined' && Array.isArray(studentScoresDB)) {
      studentScoresDB.unshift({
        nama: nama,
        nis: nis,
        level: 'KUIS',
        skor: skor,
        predikat: skor >= 90 ? 'Sangat Baik (Mumtaz)' : 'Baik',
        time: 'Baru ditambahkan'
      });
      if (typeof updateRekapTableUI === 'function') updateRekapTableUI();
    }
    var current = getNormalizedState().state;
    current.isPreviewSeed = false;
    var idx = current.entries.findIndex(function(item) {
      return String(item.nama || '').trim().toLowerCase() === nama.toLowerCase();
    });
    if (idx >= 0) {
      if (skor > current.entries[idx].skor) current.entries[idx].skor = skor;
      if (nis && !current.entries[idx].nis) current.entries[idx].nis = nis;
    } else {
      current.entries.push({ id: 'st_' + Date.now(), nama: nama, nis: nis, skor: skor, catatan: '' });
    }
    writeSyncedCertState(current);
    namaEl.value = '';
    if (nisEl) nisEl.value = '';
    window.renderStandaloneTop3Certificates();
  };

  var origFinishQuiz = typeof window.finishQuiz === 'function' ? window.finishQuiz : null;
  if (origFinishQuiz) {
    window.finishQuiz = function() {
      var res = origFinishQuiz.apply(this, arguments);
      try {
        var ctxForMotiv = readCertCtx();
        var topicLabel = (ctxForMotiv && (ctxForMotiv.materiPokok || ctxForMotiv.mapel)) || 'materi pembelajaran ini';
        var totalQ = (typeof activeQuizQuestions !== 'undefined' && Array.isArray(activeQuizQuestions)) ? activeQuizQuestions.length : 10;
        var rawScore = typeof quizScore !== 'undefined' ? Number(quizScore || 0) : 0;
        var displayScore = rawScore;
        if (totalQ > 0 && totalQ !== 10 && typeof studentScoresDB !== 'undefined' && Array.isArray(studentScoresDB) && studentScoresDB.length > 0) {
          var correctCount = Math.round(rawScore / 10);
          var scaled = Math.max(0, Math.min(100, Math.round((correctCount / totalQ) * 100)));
          displayScore = scaled;
          var predScaled = scaled >= 90 ? 'Sangat Baik (Mumtaz) \uD83C\uDF1F' : (scaled >= 70 ? 'Baik \uD83D\uDC4D' : 'Cukup');
          studentScoresDB[0].skor = scaled;
          studentScoresDB[0].akurasi = correctCount + '/' + totalQ + ' (' + scaled + '%)';
          studentScoresDB[0].predikat = predScaled;
          var fsEl = document.getElementById('cert-final-score');
          if (fsEl) fsEl.innerText = String(scaled);
          var prEl = document.getElementById('cert-predicate');
          if (prEl) prEl.innerText = predScaled;
          if (typeof updateRekapTableUI === 'function') updateRekapTableUI();
        }
        var motivEl = document.getElementById('cert-motivation');
        if (motivEl) {
          var nextMotiv = displayScore >= 90
            ? ('Luar biasa! Kamu sangat menguasai materi ' + topicLabel + '!')
            : (displayScore >= 70
              ? ('Bagus sekali! Terus amalkan nilai-nilai mulia dari materi ' + topicLabel + '!')
              : ('Terus berlatih dan pelajari kembali materi ' + topicLabel + '!'));
          motivEl.innerText = '"' + nextMotiv + '"';
        }
        var scores = snapshotScores();
        if (scores.length > 0) {
          var latest = scores[0];
          window.__realQuizAttempts.unshift(latest);
          if (latest && latest.nama) {
            var current = getNormalizedState().state;
            current.isPreviewSeed = false;
            var cleanName = String(latest.nama).trim();
            var studentNis = String(latest.nis || (window.__ACTIVE_STUDENT__ && window.__ACTIVE_STUDENT__.nis) || '');
            var idx = current.entries.findIndex(function(item) {
              return String(item.nama || '').trim().toLowerCase() === cleanName.toLowerCase();
            });
            if (idx >= 0) {
              current.entries[idx].skor = Math.max(Number(current.entries[idx].skor || 0), Number(latest.skor || 0));
              if (!current.entries[idx].nis && studentNis) current.entries[idx].nis = studentNis;
              if (latest.level) current.entries[idx].catatan = 'Level ' + latest.level;
            } else {
              current.entries.push({
                id: 'qz_' + Date.now(),
                nama: cleanName,
                nis: studentNis,
                skor: Number(latest.skor || 0),
                catatan: latest.level ? ('Level ' + latest.level) : ''
              });
            }
            if (window.__STUDENT_MODE__ && window.__MEDIA_SID__) {
              try {
                fetch(window.location.origin + '/api/student-media-attempt/' + encodeURIComponent(window.__MEDIA_SID__), {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    nama: cleanName,
                    nis: studentNis,
                    skor: Number(latest.skor || 0),
                    level: String(latest.level || '')
                  })
                })
                  .then(function(r) { return r.ok ? r.json() : null; })
                  .then(function(resp) {
                    if (resp && resp.snapshot) {
                      window.__SERVER_CERT_SNAPSHOT__ = resp.snapshot;
                      if (resp.snapshot.state) writeSyncedCertState(resp.snapshot.state);
                      window.renderStandaloneTop3Certificates();
                    }
                  })
                  .catch(function() {});
              } catch (e) {}
            } else {
              writeSyncedCertState(current);
            }
          }
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({
              type: 'MEDIA_QUIZ_ATTEMPT',
              entry: latest,
              allScores: scores
            }, window.location.origin);
          }
        }
      } catch (e) {}
      return res;
    };
  }

  window.openTop3CertificateFromMedia = function() {
    try {
      if (typeof window.playSFX === 'function') window.playSFX('click');
    } catch (e) {}
    var scores = snapshotScores();
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        type: 'MEDIA_OPEN_TOP3_CERTIFICATES',
        attempts: window.__realQuizAttempts || [],
        allScores: scores
      }, window.location.origin);
    } else {
      window.renderStandaloneTop3Certificates();
      if (typeof window.switchSection === 'function') {
        window.switchSection('sertifikat-top3');
      }
    }
  };

  function pullLatestServerSnapshot() {
    if (!window.__MEDIA_SID__) return;
    fetch(window.location.origin + '/api/interactive-media-snapshot/' + encodeURIComponent(window.__MEDIA_SID__), {
      cache: 'no-store'
    })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(data) {
        if (!data || !data.snapshot) return;
        window.__SERVER_CERT_SNAPSHOT__ = data.snapshot;
        try {
          if (data.snapshot.ctx) window.localStorage.setItem('pai_media_cert_ctx', JSON.stringify(data.snapshot.ctx));
          if (data.snapshot.state) window.localStorage.setItem('pai_media_cert_state', JSON.stringify(data.snapshot.state));
        } catch (e) {}
        hydrateMediaFromModule(readCertCtx());
        window.renderStandaloneTop3Certificates();
      })
      .catch(function() {});
  }

  function applyStudentSession(student) {
    if (!student || !student.nama) return;
    window.__ACTIVE_STUDENT__ = student;
    var gate = document.getElementById('student-login-gate');
    if (gate) gate.style.display = 'none';
    var bar = document.getElementById('student-session-bar');
    if (bar) bar.style.display = 'block';
    var nameEl = document.getElementById('student-bar-name');
    if (nameEl) nameEl.textContent = student.nama;
    var nisEl = document.getElementById('student-bar-nis');
    if (nisEl) nisEl.textContent = student.nis ? ('(NIS: ' + student.nis + ')') : '';
    ['quiz-student-name', 'pres-nama', 'ref-nama'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = student.nama;
    });
  }

  function setupStudentPortalGate(ctx) {
    if (!window.__STUDENT_MODE__) return;
    var gateMateri = document.getElementById('student-gate-materi');
    if (gateMateri) gateMateri.textContent = (ctx && (ctx.materiPokok || ctx.mapel)) || 'Media Pembelajaran Interaktif';
    var gateMeta = document.getElementById('student-gate-meta');
    if (gateMeta && ctx) {
      gateMeta.textContent = (ctx.mapel || '') + ' \u2022 ' + (ctx.kelas || '') + ' \u2022 ' + (ctx.schoolName || '') + (ctx.teacherName ? (' \u2022 Guru: ' + ctx.teacherName) : '');
    }
    var roster = (ctx && Array.isArray(ctx.attendanceStudents)) ? ctx.attendanceStudents : [];
    var pickerWrap = document.getElementById('student-roster-picker-wrap');
    var pickerSelect = document.getElementById('student-roster-select');
    if (pickerWrap && pickerSelect && roster.length > 0) {
      pickerWrap.style.display = 'block';
      pickerSelect.innerHTML = '<option value="">-- Pilih nama Anda dari daftar kelas --</option>' +
        roster.map(function(st, i) {
          var lbl = st.nis ? (st.nama + ' (NIS: ' + st.nis + ')') : st.nama;
          return '<option value="' + i + '">' + escapeHtml(lbl) + '</option>';
        }).join('');
    }
    try {
      var savedRaw = window.sessionStorage.getItem('pai_media_student_' + (window.__MEDIA_SID__ || ''));
      if (savedRaw) {
        var parsed = JSON.parse(savedRaw);
        if (parsed && parsed.nama) {
          applyStudentSession(parsed);
        }
      }
    } catch (e) {}
  }

  window.onPickStudentRoster = function(idxStr) {
    if (idxStr === '') return;
    var idx = Number(idxStr);
    var ctx = readCertCtx();
    var roster = Array.isArray(ctx.attendanceStudents) ? ctx.attendanceStudents : [];
    var st = roster[idx];
    if (!st) return;
    var namaInp = document.getElementById('student-login-nama');
    var nisInp = document.getElementById('student-login-nis');
    if (namaInp) namaInp.value = st.nama || '';
    if (nisInp) nisInp.value = st.nis || '';
  };

  window.submitStudentMediaLogin = function(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var namaInp = document.getElementById('student-login-nama');
    var nisInp = document.getElementById('student-login-nis');
    var errBox = document.getElementById('student-login-error');
    var submitBtn = document.getElementById('student-login-submit');
    var nama = namaInp ? String(namaInp.value || '').trim() : '';
    var nis = nisInp ? String(nisInp.value || '').trim() : '';
    if (errBox) errBox.style.display = 'none';
    if (nama.length < 2) {
      if (errBox) {
        errBox.textContent = 'Nama lengkap minimal 2 karakter.';
        errBox.style.display = 'block';
      }
      return false;
    }
    if (submitBtn) submitBtn.disabled = true;
    fetch(window.location.origin + '/api/student-media-login/' + encodeURIComponent(window.__MEDIA_SID__ || ''), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama: nama, nis: nis })
    })
      .then(function(r) { return r.json().then(function(d) { return { ok: r.ok, data: d }; }); })
      .then(function(res) {
        if (!res.ok || !res.data || !res.data.student) {
          if (errBox) {
            errBox.textContent = (res.data && res.data.error) || 'Gagal masuk. Periksa nama Anda.';
            errBox.style.display = 'block';
          }
          return;
        }
        try {
          window.sessionStorage.setItem('pai_media_student_' + (window.__MEDIA_SID__ || ''), JSON.stringify(res.data.student));
        } catch (e) {}
        applyStudentSession(res.data.student);
      })
      .catch(function() {
        if (errBox) {
          errBox.textContent = 'Gangguan koneksi. Silakan coba lagi.';
          errBox.style.display = 'block';
        }
      })
      .finally(function() {
        if (submitBtn) submitBtn.disabled = false;
      });
    return false;
  };

  window.logoutStudentMedia = function() {
    window.__ACTIVE_STUDENT__ = null;
    try {
      window.sessionStorage.removeItem('pai_media_student_' + (window.__MEDIA_SID__ || ''));
    } catch (e) {}
    var gate = document.getElementById('student-login-gate');
    if (gate) gate.style.display = 'flex';
    var bar = document.getElementById('student-session-bar');
    if (bar) bar.style.display = 'none';
  };

  window.addEventListener('storage', function(ev) {
    if (ev.key === 'pai_media_cert_ctx' || ev.key === 'pai_media_cert_state') {
      if (window.__SERVER_CERT_SNAPSHOT__) {
        try {
          if (ev.key === 'pai_media_cert_ctx' && ev.newValue) window.__SERVER_CERT_SNAPSHOT__.ctx = JSON.parse(ev.newValue);
          if (ev.key === 'pai_media_cert_state' && ev.newValue) window.__SERVER_CERT_SNAPSHOT__.state = JSON.parse(ev.newValue);
        } catch (e) {}
      }
      if (ev.key === 'pai_media_cert_ctx') {
        hydrateMediaFromModule(readCertCtx());
      }
      window.renderStandaloneTop3Certificates();
    }
  });

  if (syncChannel) {
    syncChannel.onmessage = function(ev) {
      var msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'CERT_CTX_SYNC' && msg.ctx) {
        if (window.__SERVER_CERT_SNAPSHOT__) window.__SERVER_CERT_SNAPSHOT__.ctx = msg.ctx;
        try { window.localStorage.setItem('pai_media_cert_ctx', JSON.stringify(msg.ctx)); } catch (e) {}
        hydrateMediaFromModule(readCertCtx());
        window.renderStandaloneTop3Certificates();
      } else if (msg.type === 'CERT_STATE_SYNC' && msg.state) {
        if (window.__SERVER_CERT_SNAPSHOT__) window.__SERVER_CERT_SNAPSHOT__.state = msg.state;
        try { window.localStorage.setItem('pai_media_cert_state', JSON.stringify(msg.state)); } catch (e) {}
        window.renderStandaloneTop3Certificates();
      }
    };
  }

  window.addEventListener('focus', pullLatestServerSnapshot);

  window.addEventListener('DOMContentLoaded', function() {
    try {
      if (window.__SERVER_CERT_SNAPSHOT__) {
        try {
          if (window.__SERVER_CERT_SNAPSHOT__.ctx) {
            window.localStorage.setItem('pai_media_cert_ctx', JSON.stringify(window.__SERVER_CERT_SNAPSHOT__.ctx));
          }
          if (window.__SERVER_CERT_SNAPSHOT__.state) {
            window.localStorage.setItem('pai_media_cert_state', JSON.stringify(window.__SERVER_CERT_SNAPSHOT__.state));
          }
        } catch (e) {}
      }
      var activeCtx = readCertCtx();
      hydrateMediaFromModule(activeCtx);
      setupStudentPortalGate(activeCtx);
      var params = new URLSearchParams(window.location.search);
      if (params.get('section') === 'sertifikat-top3' || window.location.hash === '#sertifikat-top3') {
        window.renderStandaloneTop3Certificates();
        if (typeof window.switchSection === 'function') {
          window.switchSection('sertifikat-top3');
        }
      }
    } catch (e) {}
  });
})();
</script>`;

      if (/<\/body>/i.test(patchedHtml)) {
        patchedHtml = patchedHtml.replace(/<\/body>/i, `${bridgeScript}\n</body>`);
      } else {
        patchedHtml += bridgeScript;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.type('text/html; charset=utf-8').send(patchedHtml);
    } catch (err) {
      console.error('Failed to proxy interactive media app:', err);
      res.status(502).type('text/html; charset=utf-8').send(`
        <!DOCTYPE html>
        <html lang="id">
          <body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f8fafc;color:#1e293b;text-align:center;padding:24px;">
            <div>
              <h2>Gagal memuat Media Pembelajaran Interaktif</h2>
              <p>Silakan klik tombol <strong>Muat Ulang</strong> atau <strong>Buka Tab Baru</strong> di kanan atas.</p>
            </div>
          </body>
        </html>
      `);
    }
  }

  app.get('/api/interactive-media-app', async (req: Request, res: Response) => {
    const sidParam = typeof req.query.sid === 'string' ? req.query.sid.trim() : '';
    const studentMode = req.query.mode === 'siswa' || req.query.role === 'siswa';
    return renderInteractiveMediaPage(req, res, { sidParam, studentMode });
  });

  app.get('/media-siswa', async (req: Request, res: Response) => {
    const sidParam = typeof req.query.sid === 'string' ? req.query.sid.trim() : '';
    return renderInteractiveMediaPage(req, res, { sidParam, studentMode: true });
  });

  app.get('/media-siswa/:sid', async (req: Request, res: Response) => {
    const sidParam = typeof req.params.sid === 'string' ? req.params.sid.trim() : '';
    return renderInteractiveMediaPage(req, res, { sidParam, studentMode: true });
  });

  // Centralized Modules CRUD
  app.get('/api/modules', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const scopeAll = req.authUser.role === 'admin' && req.authUser.activeMode === 'admin';
    const modules = listModulesForUser(req.authUser.id, scopeAll);
    res.json({ modules });
  });

  app.post('/api/modules', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const input = req.body?.input as ModuleFormInput | undefined;
    const content = req.body?.content as GeneratedModuleContent | undefined;

    if (!title || !input || !content) {
      return res.status(400).json({ error: 'Data modul ajar tidak lengkap untuk disimpan.' });
    }
    const saved = saveModuleRecord({
      userId: req.authUser.id,
      title,
      input: sanitizeModuleInputSignatures(input),
      content,
    });
    res.status(201).json({ module: saved });
  });

  app.put('/api/modules/:id', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const moduleId = Number(req.params.id);
    if (!Number.isInteger(moduleId)) {
      return res.status(400).json({ error: 'ID modul tidak valid.' });
    }
    const existing = getModuleById(moduleId);
    if (!existing) {
      return res.status(404).json({ error: 'Modul ajar tidak ditemukan.' });
    }
    if (existing.userId !== req.authUser.id && req.authUser.role !== 'admin') {
      return res.status(403).json({ error: 'Anda tidak memiliki izin mengubah modul milik guru lain.' });
    }
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : existing.title;
    const rawInput = (req.body?.input as ModuleFormInput) || existing.input;
    const input = sanitizeModuleInputSignatures(rawInput);
    const content = (req.body?.content as GeneratedModuleContent) || existing.content;
    const updated = updateModuleRecord(moduleId, { title, input, content });
    res.json({ module: updated });
  });

  app.delete('/api/modules/:id', requireAuth, requirePasswordUpdated, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) return res.status(401).json({ error: 'Unauthorized' });
    const moduleId = Number(req.params.id);
    if (!Number.isInteger(moduleId)) {
      return res.status(400).json({ error: 'ID modul tidak valid.' });
    }
    const existing = getModuleById(moduleId);
    if (!existing) {
      return res.status(404).json({ error: 'Modul ajar tidak ditemukan.' });
    }
    if (existing.userId !== req.authUser.id && req.authUser.role !== 'admin') {
      return res.status(403).json({ error: 'Anda tidak memiliki izin menghapus modul milik guru lain.' });
    }
    deleteModuleRecord(moduleId);
    res.json({ success: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
