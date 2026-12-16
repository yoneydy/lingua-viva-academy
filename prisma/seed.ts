import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'

const dbPath = path.join(process.cwd(), 'dev.db')
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })
const db = new PrismaClient({ adapter } as never)

async function main() {
  // Admin user
  const adminPw = await bcrypt.hash('admin123', 12)
  const admin = await db.user.upsert({
    where: { email: 'admin@linguaviva.com' },
    update: {},
    create: { name: 'Professor Carlos Silva', email: 'admin@linguaviva.com', password: adminPw, role: 'admin' },
  })

  // Teacher
  const teacherPw = await bcrypt.hash('teacher123', 12)
  const teacher = await db.user.upsert({
    where: { email: 'profe@linguaviva.com' },
    update: {},
    create: { name: 'Prof. Carlos Silva', email: 'profe@linguaviva.com', password: teacherPw, role: 'teacher' },
  })

  // Demo student
  const studentPw = await bcrypt.hash('student123', 12)
  const student = await db.user.upsert({
    where: { email: 'estudiante@demo.com' },
    update: {},
    create: { name: 'María González', email: 'estudiante@demo.com', password: studentPw, role: 'student' },
  })

  // Courses
  const courses = [
    { slug: 'portugues-basico-a1', title: 'Portugués Básico A1', subtitle: 'Tu primer paso al portugués', description: 'Aprende los fundamentos del portugués: saludos, vocabulario esencial y expresiones cotidianas para desenvolverte en situaciones básicas.', level: 'A1', price: 79, duration: 8, hoursTotal: 24, featured: true, published: true },
    { slug: 'portugues-elemental-a2', title: 'Portugués Elemental A2', subtitle: 'Conversaciones del día a día', description: 'Desarrolla tu capacidad para mantener conversaciones sencillas y manejar situaciones cotidianas con confianza.', level: 'A2', price: 89, duration: 10, hoursTotal: 30, featured: true, published: true },
    { slug: 'portugues-intermedio-b1', title: 'Portugués Intermedio B1', subtitle: 'Fluidez y gramática avanzada', description: 'Alcanza la fluidez en conversación, comprende textos y audios complejos, y domina las estructuras gramaticales fundamentales.', level: 'B1', price: 99, duration: 12, hoursTotal: 36, featured: true, published: true },
    { slug: 'portugues-intermedio-b2', title: 'Portugués Intermedio-Alto B2', subtitle: 'Comunicación efectiva y precisa', description: 'Comunícate con efectividad sobre una amplia gama de temas y comprende discursos complejos.', level: 'B2', price: 109, duration: 14, hoursTotal: 42, published: true },
    { slug: 'portugues-avanzado-c1', title: 'Portugués Avanzado C1', subtitle: 'Dominio y expresión avanzada', description: 'Exprésate con fluidez, espontaneidad y precisión en contextos académicos y profesionales.', level: 'C1', price: 129, duration: 16, hoursTotal: 48, published: true },
    { slug: 'portugues-empresarial', title: 'Portugués Empresarial', subtitle: 'Para negocios y trabajo', description: 'Domina el vocabulario y las estructuras del portugués en contextos empresariales, negociaciones y presentaciones profesionales.', level: 'business', price: 149, duration: 10, hoursTotal: 30, featured: true, published: true },
  ]

  for (const c of courses) {
    const course = await db.course.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c },
    })

    // Add sample module and lessons
    const mod = await db.module.create({
      data: { courseId: course.id, title: 'Módulo 1 — Introducción', order: 1 },
    })
    await db.lesson.createMany({
      data: [
        { moduleId: mod.id, title: 'Presentación del curso', type: 'video', duration: 10, order: 1 },
        { moduleId: mod.id, title: 'Pronunciación básica', type: 'video', duration: 20, order: 2 },
        { moduleId: mod.id, title: 'Materiales de bienvenida', type: 'text', duration: 5, order: 3 },
      ],
    })
  }

  // Enroll demo student in A1
  const a1 = await db.course.findUnique({ where: { slug: 'portugues-basico-a1' } })
  if (a1) {
    const enrollment = await db.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: a1.id } },
      update: {},
      create: { userId: student.id, courseId: a1.id, status: 'active' },
    })
    await db.payment.upsert({
      where: { id: 'seed-payment-1' },
      update: {},
      create: { id: 'seed-payment-1', userId: student.id, enrollmentId: enrollment.id, amount: a1.price, status: 'paid', paidAt: new Date() },
    })

    // Sample class sessions with Zoom and Google Meet
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 3)
    nextWeek.setHours(18, 0, 0, 0)

    const nextWeek2 = new Date()
    nextWeek2.setDate(nextWeek2.getDate() + 7)
    nextWeek2.setHours(19, 0, 0, 0)

    await db.classSession.upsert({
      where: { id: 'seed-session-1' },
      update: {},
      create: {
        id: 'seed-session-1',
        courseId: a1.id,
        teacherId: teacher.id,
        title: 'Clase en vivo – Pronunciación A1',
        description: 'Práctica oral de saludos y presentaciones',
        meetingUrl: 'https://zoom.us/j/123456789',
        meetingPlatform: 'zoom',
        scheduledAt: nextWeek,
        durationMin: 60,
        status: 'scheduled',
      },
    })

    await db.classSession.upsert({
      where: { id: 'seed-session-2' },
      update: {},
      create: {
        id: 'seed-session-2',
        courseId: a1.id,
        teacherId: teacher.id,
        title: 'Tutoría grupal – Vocabulario cotidiano',
        description: 'Repaso de vocabulario con ejercicios en vivo',
        meetingUrl: 'https://meet.google.com/abc-defg-hij',
        meetingPlatform: 'meet',
        scheduledAt: nextWeek2,
        durationMin: 90,
        status: 'scheduled',
      },
    })
  }

  console.log('✅ Seed completed')
  console.log('   Admin:    admin@linguaviva.com / admin123')
  console.log('   Profesor: profe@linguaviva.com / teacher123')
  console.log('   Alumno:   estudiante@demo.com / student123')
}

main().catch(console.error).finally(() => db.$disconnect())
