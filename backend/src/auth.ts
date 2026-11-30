import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { NextFunction, Request, Response } from 'express'
export type Role = 'Super Admin' | 'Admin' | 'Editor'
export type AuthUser = { id: string; email: string; role: Role }
const secret = () => process.env.JWT_SECRET || 'development-only-secret'
export const hashPassword = (value: string) => bcrypt.hash(value, 12)
export const verifyPassword = (value: string, hash: string) => bcrypt.compare(value, hash)
export const createToken = (user: AuthUser) => jwt.sign(user, secret(), { expiresIn: '8h' })
export function setAuthCookie(res: Response, token: string) { res.cookie('fkg_session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 }) }
export function requireAuth(req: Request, res: Response, next: NextFunction) { const token = req.cookies?.fkg_session as string | undefined; if (!token) return res.status(401).json({ error: 'احراز هویت لازم است' }); try { req.user = jwt.verify(token, secret()) as AuthUser; next() } catch { res.status(401).json({ error: 'نشست شما منقضی شده است' }) } }
export function requireRole(...roles: Role[]) { return (req: Request, res: Response, next: NextFunction) => req.user && roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'دسترسی کافی ندارید' }) }
