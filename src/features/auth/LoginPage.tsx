import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Zap, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import type { User, Role } from '../../types'

const ROLE_HOME: Record<Role, string> = {
  DATA_STEWARD:  '/dashboard',
  DATA_ENGINEER: '/quarantine',
  SYSTEM_ADMIN:  '/admin/agents',
}
import { toast } from 'sonner'

// Demo credentials
const DEMO_USERS: Record<string, User & { password: string }> = {
  'steward@datasense.io': {
    id: 'u1', name: 'Linh Nguyen', email: 'steward@datasense.io', password: 'demo123',
    role: 'DATA_STEWARD', team: 'team_ecom',
  },
  'engineer@datasense.io': {
    id: 'u2', name: 'Minh Tran', email: 'engineer@datasense.io', password: 'demo123',
    role: 'DATA_ENGINEER', team: 'team_platform',
  },
  'admin@datasense.io': {
    id: 'u3', name: 'Hung Le', email: 'admin@datasense.io', password: 'demo123',
    role: 'SYSTEM_ADMIN', team: 'infra',
  },
}

const DEMO_QUICK = [
  { label: 'Data Steward', email: 'steward@datasense.io', color: 'from-brand-500 to-purple-600' },
  { label: 'Data Engineer', email: 'engineer@datasense.io', color: 'from-emerald-500 to-teal-600' },
  { label: 'System Admin', email: 'admin@datasense.io', color: 'from-amber-500 to-orange-600' },
]

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e?: React.FormEvent, quickEmail?: string) => {
    e?.preventDefault()
    const targetEmail = quickEmail ?? email
    setLoading(true)

    await new Promise((r) => setTimeout(r, 600))
    const user = DEMO_USERS[targetEmail]

    if (user && (quickEmail || password === user.password)) {
      const { password: _, ...userData } = user
      login(userData, 'demo-token-' + Date.now())
      toast.success(`Welcome back, ${userData.name}!`)
      navigate(ROLE_HOME[userData.role])
    } else {
      toast.error('Invalid credentials. Try a demo account below.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-surface-900 flex">
      {/* Left — Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-surface-900 via-surface-850 to-surface-900 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-purple-600/8" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10 flex flex-col justify-center px-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-3 mb-12"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center shadow-glow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">DataSense</p>
              <p className="text-xs text-slate-500">Observability Platform</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="text-4xl font-bold text-white leading-tight text-balance mb-4">
              Intelligent Data<br />
              <span className="gradient-text">Quality at Scale</span>
            </h2>
            <p className="text-slate-400 text-base leading-relaxed max-w-sm">
              Multi-agent platform that automatically profiles, validates, and monitors your Big Data pipelines in real time.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-12 grid grid-cols-3 gap-4"
          >
            {[
              { value: '18', label: 'Use Cases' },
              { value: '99%', label: 'Agent SLA' },
              { value: '<100ms', label: 'Dashboard P95' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card p-4 text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right — Login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center shadow-glow-sm">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <p className="text-base font-bold text-white">DataSense</p>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-1">Sign in</h1>
            <p className="text-sm text-slate-500">Access your observability dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              icon={<Mail className="w-3.5 h-3.5" />}
              required
            />
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              icon={<Lock className="w-3.5 h-3.5" />}
              iconRight={
                <button type="button" onClick={() => setShowPw((v) => !v)} className="text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              }
              required
            />
            <Button type="submit" className="w-full" size="lg" loading={loading} iconRight={<ArrowRight className="w-4 h-4" />}>
              Sign in
            </Button>
          </form>

          {/* Quick demo access */}
          <div className="mt-8">
            <div className="relative flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-white/8" />
              <span className="text-xs text-slate-600">Quick demo access</span>
              <div className="flex-1 h-px bg-white/8" />
            </div>
            <div className="space-y-2">
              {DEMO_QUICK.map((d) => (
                <button
                  key={d.email}
                  onClick={() => handleLogin(undefined, d.email)}
                  disabled={loading}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-white/8 hover:border-white/15 hover:bg-white/4 transition-all duration-150 disabled:opacity-50 text-left group"
                >
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${d.color} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-xs font-bold text-white">{d.label[0]}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">{d.label}</p>
                    <p className="text-2xs text-slate-500">{d.email}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 ml-auto transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
