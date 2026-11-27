import { useEffect, useMemo, useState } from 'react'
import {
  ArrowsClockwise,
  Bed,
  CalendarBlank,
  CheckCircle,
  Clock,
  CurrencyDollar,
  FirstAidKit,
  GlobeHemisphereWest,
  MagnifyingGlass,
  Plus,
  Receipt,
  Stethoscope,
  Users,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  APPOINTMENTS,
  DOCTORS,
  INVOICES,
  PATIENTS,
  ROOMS,
  WEEK_APPOINTMENTS,
  doctorName,
  patientName,
  type Appointment,
  type ApptStatus,
  type DoctorStatus,
  type Invoice,
  type Room,
  type RoomStatus,
} from './data/clinic'

const LANG_KEY = 'clinic-crm-lang'
const APPTS_KEY = 'clinic-crm-appointments'
const INVOICES_KEY = 'clinic-crm-invoices'
const ROOMS_KEY = 'clinic-crm-rooms'
const TODAY = '2026-11-27'

function loadAppts(): Appointment[] {
  try {
    const raw = localStorage.getItem(APPTS_KEY)
    if (!raw) return APPOINTMENTS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return APPOINTMENTS
    return parsed.filter(
      (a): a is Appointment =>
        !!a && typeof a === 'object' &&
        typeof (a as Appointment).id === 'string' &&
        typeof (a as Appointment).patientId === 'string' &&
        typeof (a as Appointment).doctorId === 'string' &&
        typeof (a as Appointment).time === 'string' &&
        typeof (a as Appointment).status === 'string',
    )
  } catch {
    return APPOINTMENTS
  }
}

function loadInvoices(): Invoice[] {
  try {
    const raw = localStorage.getItem(INVOICES_KEY)
    if (!raw) return INVOICES
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return INVOICES
    return parsed.filter(
      (v): v is Invoice =>
        !!v && typeof v === 'object' &&
        typeof (v as Invoice).id === 'string' &&
        typeof (v as Invoice).amountCents === 'number' &&
        typeof (v as Invoice).status === 'string',
    )
  } catch {
    return INVOICES
  }
}

function loadRooms(): Room[] {
  try {
    const raw = localStorage.getItem(ROOMS_KEY)
    if (!raw) return ROOMS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return ROOMS
    return parsed.filter(
      (r): r is Room =>
        !!r && typeof r === 'object' &&
        typeof (r as Room).id === 'string' &&
        typeof (r as Room).status === 'string',
    )
  } catch {
    return ROOMS
  }
}

const STATUS_STYLE: Record<ApptStatus, string> = {
  confirmed: 'bg-sky-100 text-sky-800 ring-sky-200',
  checkedIn: 'bg-amber-100 text-amber-800 ring-amber-200',
  completed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  noShow: 'bg-rose-100 text-rose-800 ring-rose-200',
}

const DOCTOR_STYLE: Record<DoctorStatus, string> = {
  available: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  inConsultation: 'bg-amber-100 text-amber-800 ring-amber-200',
  off: 'bg-slate-100 text-slate-600 ring-slate-200',
}

const ROOM_STYLE: Record<RoomStatus, string> = {
  occupied: 'bg-rose-100 text-rose-800 ring-rose-200',
  available: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  cleaning: 'bg-amber-100 text-amber-800 ring-amber-200',
}

const INVOICE_STYLE: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  overdue: 'bg-rose-100 text-rose-800 ring-rose-200',
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [appts, setAppts] = useState<Appointment[]>(loadAppts)
  const [invoices, setInvoices] = useState<Invoice[]>(loadInvoices)
  const [rooms, setRooms] = useState<Room[]>(loadRooms)
  const [search, setSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null)

  const [formPatient, setFormPatient] = useState('')
  const [formDoctor, setFormDoctor] = useState('')
  const [formDate, setFormDate] = useState(TODAY)
  const [formTime, setFormTime] = useState('15:00')
  const [formReason, setFormReason] = useState('')
  const [formError, setFormError] = useState('')
  const [formNotice, setFormNotice] = useState('')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(APPTS_KEY, JSON.stringify(appts))
    } catch {
      // storage unavailable
    }
  }, [appts])

  useEffect(() => {
    try {
      localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices))
    } catch {
      // storage unavailable
    }
  }, [invoices])

  useEffect(() => {
    try {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms))
    } catch {
      // storage unavailable
    }
  }, [rooms])

  const nf = useMemo(() => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US'), [lang])

  // ---- Live-computed figures ----
  const todayAppts = useMemo(
    () => appts.filter((a) => a.date === TODAY).sort((a, b) => a.time.localeCompare(b.time)),
    [appts],
  )
  const countByStatus = useMemo(() => {
    const c: Record<ApptStatus, number> = { confirmed: 0, checkedIn: 0, completed: 0, noShow: 0 }
    for (const a of todayAppts) c[a.status] += 1
    return c
  }, [todayAppts])

  const occupiedRooms = rooms.filter((r) => r.status === 'occupied').length
  const occupancyPct = rooms.length > 0 ? (occupiedRooms / rooms.length) * 100 : 0

  const billing = useMemo(() => {
    let paid = 0
    let pending = 0
    let overdue = 0
    for (const v of invoices) {
      if (v.status === 'paid') paid += v.amountCents
      else if (v.status === 'pending') pending += v.amountCents
      else if (v.status === 'overdue') overdue += v.amountCents
    }
    return { paid, pending, overdue, total: paid + pending + overdue, outstanding: pending + overdue }
  }, [invoices])

  const balanceFor = (patientId: string): number =>
    invoices
      .filter((v) => v.patientId === patientId && v.status !== 'paid')
      .reduce((s, v) => s + v.amountCents, 0)

  const filteredPatients = PATIENTS.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const selected = selectedPatient ? PATIENTS.find((p) => p.id === selectedPatient) ?? null : null
  const selectedUpcoming = selected
    ? appts
        .filter((a) => a.patientId === selected.id && (a.status === 'confirmed' || a.status === 'checkedIn'))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    : []

  const weekTotal = WEEK_APPOINTMENTS.reduce((s, d) => s + d.count, 0)
  const weekMax = Math.max(...WEEK_APPOINTMENTS.map((d) => d.count), 1)
  const doctorsAvailable = DOCTORS.filter((d) => d.status === 'available').length

  // ---- Actions ----
  const advanceAppt = (id: string, next: ApptStatus) => {
    setAppts((prev) => prev.map((a) => (a.id === id ? { ...a, status: next } : a)))
  }

  const markPaid = (id: string) => {
    setInvoices((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'paid' } : v)))
  }

  const markRoomReady = (id: string) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'available' } : r)))
  }

  const submitForm = () => {
    if (!formPatient) {
      setFormError(t('form.selectPatient'))
      return
    }
    if (!formDoctor) {
      setFormError(t('form.selectDoctor'))
      return
    }
    if (!formDate) {
      setFormError(t('form.selectDate'))
      return
    }
    if (!formTime) {
      setFormError(t('form.selectTime'))
      return
    }
    if (formReason.trim().length === 0) {
      setFormError(t('form.reasonRequired'))
      return
    }
    const clash = appts.some(
      (a) =>
        a.doctorId === formDoctor && a.date === formDate && a.time === formTime && a.status !== 'noShow',
    )
    if (clash) {
      setFormError(t('form.doubleBooked'))
      return
    }
    setFormError('')
    const id = `APT-${String(appts.length + 11).padStart(2, '0')}-${Date.now().toString(36).toUpperCase()}`
    setAppts((prev) => [
      ...prev,
      { id, time: formTime, date: formDate, patientId: formPatient, doctorId: formDoctor, reason: formReason.trim(), status: 'confirmed' },
    ])
    setFormPatient('')
    setFormDoctor('')
    setFormDate(TODAY)
    setFormTime('15:00')
    setFormReason('')
    setFormNotice(t('form.added'))
    window.setTimeout(() => setFormNotice(''), 4000)
  }

  const resetDemo = () => {
    setAppts(APPOINTMENTS)
    setInvoices(INVOICES)
    setRooms(ROOMS)
    setSearch('')
    setSelectedPatient(null)
    setFormPatient('')
    setFormDoctor('')
    setFormDate(TODAY)
    setFormTime('15:00')
    setFormReason('')
    setFormError('')
    setFormNotice('')
    try {
      localStorage.removeItem(APPTS_KEY)
      localStorage.removeItem(INVOICES_KEY)
      localStorage.removeItem(ROOMS_KEY)
    } catch {
      // storage unavailable
    }
  }

  return (
    <div className="min-h-screen bg-teal-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-sm">
              <FirstAidKit size={26} weight="fill" />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{t('app.name')}</p>
              <p className="text-xs font-semibold text-slate-500">{t('app.tagline')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <GlobeHemisphereWest size={18} />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <ArrowsClockwise size={18} />
              {t('actions.reset')}
            </button>
          </div>
        </header>

        <div className="mt-6">
          <p className="text-sm font-semibold text-teal-700">{t('header.greeting')}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{t('header.title')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('header.subtitle')}</p>
        </div>

        {/* Stats row */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 p-5 text-white shadow-sm">
            <div className="flex items-center gap-2 text-teal-100">
              <CalendarBlank size={18} />
              <p className="text-sm font-semibold">{t('stats.appointments')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(todayAppts.length)}</p>
            <p className="mt-1 text-xs text-teal-100">{t('stats.appointmentsSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <CheckCircle size={18} />
              <p className="text-sm font-semibold">{t('stats.checkedIn')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(countByStatus.checkedIn)}</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.checkedInSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <Bed size={18} />
              <p className="text-sm font-semibold">{t('stats.occupancy')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{occupancyPct.toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-500">
              {t('stats.occupancySub')} · {nf.format(occupiedRooms)}/{nf.format(rooms.length)}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <CurrencyDollar size={18} />
              <p className="text-sm font-semibold">{t('stats.outstanding')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{formatMoney(billing.outstanding)}</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.outstandingSub')}</p>
          </div>
        </section>

        {/* Schedule + week chart + doctors */}
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
            <div className="flex items-center gap-2">
              <CalendarBlank size={20} className="text-teal-600" />
              <h2 className="text-lg font-extrabold">{t('schedule.title')}</h2>
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-extrabold text-teal-800">
                {nf.format(todayAppts.length)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('schedule.subtitle')}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              {(['confirmed', 'checkedIn', 'completed', 'noShow'] as const).map((s) => (
                <span key={s} className={`rounded-full px-2.5 py-1 ring-1 ${STATUS_STYLE[s]}`}>
                  {t(`status.${s}`)} · {nf.format(countByStatus[s])}
                </span>
              ))}
            </div>
            {todayAppts.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">{t('schedule.empty')}</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {todayAppts.map((a) => (
                  <li key={a.id} className="rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1 text-sm font-extrabold">
                        <Clock size={15} className="text-teal-700" />
                        {a.time}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${STATUS_STYLE[a.status]}`}>
                        {t(`status.${a.status}`)}
                      </span>
                      <span className="ms-auto text-xs font-semibold text-slate-500">{a.date}</span>
                    </div>
                    <p className="mt-2 text-sm font-extrabold">{patientName(PATIENTS, a.patientId)}</p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {doctorName(DOCTORS, a.doctorId)} · {a.reason}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {a.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => advanceAppt(a.id, 'checkedIn')}
                          className="flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                        >
                          <CheckCircle size={14} />
                          {t('schedule.checkIn')}
                        </button>
                      )}
                      {a.status === 'checkedIn' && (
                        <button
                          type="button"
                          onClick={() => advanceAppt(a.id, 'completed')}
                          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle size={14} />
                          {t('schedule.complete')}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-lg font-extrabold">{t('chart.title')}</h2>
              <p className="mt-1 text-sm text-slate-500">{t('chart.subtitle')}</p>
              <p className="mt-3 text-sm font-bold text-slate-700">
                {t('chart.total')}: {nf.format(weekTotal)}
              </p>
              <svg viewBox="0 0 320 180" className="mt-4 w-full" role="img" aria-label={t('chart.title')}>
                {WEEK_APPOINTMENTS.map((d, i) => {
                  const w = 320 / WEEK_APPOINTMENTS.length
                  const h = (d.count / weekMax) * 120
                  const x = i * w + w * 0.18
                  const bw = w * 0.64
                  const cx = x + bw / 2
                  const cy = 150 - h
                  return (
                    <g key={d.day}>
                      <rect x={x} y={cy} width={bw} height={h} rx={5} fill={d.day === 'Fri' ? '#0d9488' : '#99f6e4'} />
                      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
                        {d.count}
                      </text>
                      <text x={cx} y={168} textAnchor="middle" fontSize="10" fill="#64748b">
                        {d.day}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-2">
                <Stethoscope size={20} className="text-teal-600" />
                <h2 className="text-lg font-extrabold">{t('doctors.title')}</h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                  {nf.format(doctorsAvailable)}/{nf.format(DOCTORS.length)}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">{t('doctors.subtitle')}</p>
              <ul className="mt-4 space-y-3">
                {DOCTORS.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 rounded-xl bg-teal-50 px-3 py-2.5 ring-1 ring-teal-100">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-extrabold text-white">
                      {d.name.replace('Dr. ', '').charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{d.name}</p>
                      <p className="text-xs text-slate-500">
                        {d.specialty} · {t('doctors.shift')} {d.shift}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${DOCTOR_STYLE[d.status]}`}>
                      {t(`doctors.${d.status}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Patients */}
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-teal-600" />
            <h2 className="text-lg font-extrabold">{t('patients.title')}</h2>
            <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-extrabold text-teal-800">
              {nf.format(filteredPatients.length)} / {nf.format(PATIENTS.length)}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">{t('patients.subtitle')}</p>
          <label className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-300 focus-within:ring-2 focus-within:ring-teal-600">
            <MagnifyingGlass size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('patients.searchPlaceholder')}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          {filteredPatients.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">{t('patients.noResults')}</p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredPatients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPatient(p.id)}
                  className={`rounded-2xl p-4 text-start ring-1 transition-colors ${
                    selectedPatient === p.id
                      ? 'bg-teal-600 text-white ring-teal-600'
                      : 'bg-teal-50 ring-teal-100 hover:bg-teal-100'
                  }`}
                >
                  <p className="text-sm font-extrabold">{p.name}</p>
                  <p className={`mt-1 text-xs ${selectedPatient === p.id ? 'text-teal-100' : 'text-slate-500'}`}>
                    {t('patients.phone')}: {p.phone}
                  </p>
                  <p className={`text-xs ${selectedPatient === p.id ? 'text-teal-100' : 'text-slate-500'}`}>
                    {t('patients.lastVisit')}: {p.lastVisit}
                  </p>
                  <p className="mt-2 text-sm font-extrabold">{formatMoney(balanceFor(p.id))}</p>
                  <p className={`text-xs ${selectedPatient === p.id ? 'text-teal-100' : 'text-slate-500'}`}>
                    {t('patients.balance')}
                  </p>
                </button>
              ))}
            </div>
          )}
          {selected && (
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-extrabold">
                  {t('patients.detail')}: {selected.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  aria-label={t('actions.cancel')}
                  className="rounded-full bg-white p-1.5 ring-1 ring-slate-300 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {t('patients.phone')}: {selected.phone} · {selected.email} · {t('patients.age')}: {nf.format(selected.age)} ·{' '}
                {t('patients.lastVisit')}: {selected.lastVisit} · {t('patients.balance')}: {formatMoney(balanceFor(selected.id))}
              </p>
              <h4 className="mt-4 text-sm font-extrabold">{t('patients.upcoming')}</h4>
              {selectedUpcoming.length === 0 ? (
                <p className="mt-1 text-sm text-slate-500">{t('patients.noUpcoming')}</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {selectedUpcoming.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
                      <span className="flex items-center gap-1 font-bold">
                        <Clock size={14} className="text-teal-700" />
                        {a.date} · {a.time}
                      </span>
                      <span>{doctorName(DOCTORS, a.doctorId)}</span>
                      <span className="text-slate-500">{a.reason}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${STATUS_STYLE[a.status]}`}>
                        {t(`status.${a.status}`)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Rooms + Billing */}
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Bed size={20} className="text-teal-600" />
              <h2 className="text-lg font-extrabold">{t('rooms.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('rooms.subtitle')}</p>
            <p className="mt-3 text-sm font-bold text-slate-700">
              {t('rooms.occupancyRate')}: {occupancyPct.toFixed(1)}% · {t('rooms.occupied')} {nf.format(occupiedRooms)} /{' '}
              {nf.format(rooms.length)}
            </p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all"
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
            <ul className="mt-4 space-y-2">
              {rooms.map((r) => (
                <li key={r.id} className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2.5 ring-1 ring-teal-100">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold">{r.name}</p>
                    <p className="text-xs text-slate-500">
                      {t('rooms.type')}: {r.kind}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${ROOM_STYLE[r.status]}`}>
                    {t(`rooms.${r.status}`)}
                  </span>
                  {r.status === 'cleaning' && (
                    <button
                      type="button"
                      onClick={() => markRoomReady(r.id)}
                      className="rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                    >
                      {t('rooms.markReady')}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
            <div className="flex items-center gap-2">
              <Receipt size={20} className="text-teal-600" />
              <h2 className="text-lg font-extrabold">{t('billing.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('billing.subtitle')}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-100">
                <p className="text-xs font-bold text-emerald-800">{t('billing.paid')}</p>
                <p className="mt-1 text-lg font-extrabold">{formatMoney(billing.paid)}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 ring-1 ring-amber-100">
                <p className="text-xs font-bold text-amber-800">{t('billing.pending')}</p>
                <p className="mt-1 text-lg font-extrabold">{formatMoney(billing.pending)}</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 ring-1 ring-rose-100">
                <p className="text-xs font-bold text-rose-800">{t('billing.overdue')}</p>
                <p className="mt-1 text-lg font-extrabold">{formatMoney(billing.overdue)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <p className="text-xs font-bold text-slate-700">{t('billing.totalBilled')}</p>
                <p className="mt-1 text-lg font-extrabold">{formatMoney(billing.total)}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {invoices.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-teal-50 px-3 py-2.5 ring-1 ring-teal-100">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold">
                      {v.id} · {patientName(PATIENTS, v.patientId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {v.service} · {v.date}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${INVOICE_STYLE[v.status]}`}>
                    {t(`billing.${v.status}`)}
                  </span>
                  <span className="text-sm font-extrabold">{formatMoney(v.amountCents)}</span>
                  {v.status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => markPaid(v.id)}
                      className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      {t('billing.markPaid')}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Add appointment */}
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-2">
            <Plus size={20} className="text-teal-600" />
            <h2 className="text-lg font-extrabold">{t('form.title')}</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">{t('form.subtitle')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('form.patientLabel')}</span>
              <select
                value={formPatient}
                onChange={(e) => setFormPatient(e.target.value)}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">{t('form.choosePatient')}</option>
                {PATIENTS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('form.doctorLabel')}</span>
              <select
                value={formDoctor}
                onChange={(e) => setFormDoctor(e.target.value)}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">{t('form.chooseDoctor')}</option>
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('form.reasonLabel')}</span>
              <input
                value={formReason}
                onChange={(e) => setFormReason(e.target.value)}
                placeholder={t('form.reasonPlaceholder')}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </label>
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('form.dateLabel')}</span>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </label>
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('form.timeLabel')}</span>
              <input
                type="time"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={submitForm}
                className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700"
              >
                <Plus size={16} weight="bold" />
                {t('form.submit')}
              </button>
            </div>
          </div>
          {formError && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
              {formError}
            </p>
          )}
          {formNotice && (
            <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              {formNotice}
            </p>
          )}
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-4 pb-2 text-center text-xs text-slate-500">
          <p>{t('footer.demo')}</p>
          <p className="mt-1">{t('footer.madeWith')}</p>
        </footer>
      </div>
    </div>
  )
}
