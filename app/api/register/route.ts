import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  const { name, email, password, phone } = await req.json()
  if (!name || !email || !password) return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  const exists = await db.user.findUnique({ where: { email } })
  if (exists) return NextResponse.json({ error: 'Este email ya está registrado' }, { status: 409 })
  const hashed = await bcrypt.hash(password, 12)
  const user = await db.user.create({
    data: { name, email, password: hashed, phone: phone || null, role: 'student' },
  })
  return NextResponse.json({ id: user.id, name: user.name, email: user.email }, { status: 201 })
}
