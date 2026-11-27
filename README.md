# Medora Clinic — Clinic CRM Dashboard

An original clinic operations dashboard, written from scratch in
React 19 + TypeScript + Vite + Tailwind CSS v4. All code, copy, and demo
content in this project is original.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel whose partial
title was "Clinic CRM Dashboard". Only the partial title was visible —
Facebook's login wall blocked watching the video itself — so this is
**not a frame-by-frame copy**. It is a faithful interpretation of that
kind of dashboard (a medical clinic management dashboard) rebuilt in a
clean modern house style under the original brand name "Medora Clinic".
It is deliberately **clinic operations** (schedule, rooms, billing),
not patient vitals — so it is distinct from Carevo, the patient health
dashboard in the same series.

## What it does

- **Today's appointments** — 10 appointments for Friday 27 November
  2026, each with time, patient, doctor and reason. Status counts are
  live: Confirmed 5, Checked-in 2, Completed 2, No-show 1. A working
  **Check in** button moves Confirmed → Checked-in, and a **Complete**
  button moves Checked-in → Completed; all counts recompute live.
- **This week chart** — hand-drawn SVG bar chart of appointments per
  day (Mon 14, Tue 18, Wed 12, Thu 16, Fri 10, Sat 8, Sun 0; total 78
  — verified by script). Friday is highlighted as today.
- **Doctors on duty** — 6 doctors with specialty, shift and current
  status: Available 3, In consultation 2, Off 1.
- **Patients** — 8 fictional patients with text search by name.
  Clicking a patient opens a detail view with phone, email, age, last
  visit, upcoming appointments and an outstanding balance computed
  live from their unpaid invoices.
- **Rooms & beds** — 8 rooms with status (Occupied 5, Available 2,
  Cleaning 1). Occupancy is computed live: 5 / 8 = **62.5%**, shown
  with a progress bar. A **Mark ready** button moves a Cleaning room
  to Available and recomputes occupancy.
- **Billing summary** — totals live-computed from 10 invoices stored
  in integer cents so sums are exact: Paid **$505.00**
  ($120.00 + $85.00 + $240.00 + $60.00), Pending **$425.00**
  ($150.00 + $95.00 + $180.00), Overdue **$430.00**
  ($220.00 + $75.00 + $135.00), Total billed **$1,360.00**,
  Outstanding **$855.00** (verified by script). Each unpaid invoice
  has a working **Mark paid** button that moves it to Paid and
  recomputes every total and every patient's balance.
- **Add-appointment form** — patient, doctor, date, time and reason,
  with validation. It **rejects double-booking**: booking the same
  doctor at the same date and time shows an error message and adds
  nothing. Valid bookings are added to the schedule as Confirmed.
- **Bilingual EN / عربي** — full language toggle (saved in
  `localStorage` under `clinic-crm-lang`); switches the whole UI to
  Arabic with RTL layout.
- **Reset demo data** — restores the original demo state.

Appointments, invoices and rooms persist in `localStorage` (keys
prefixed `clinic-crm-`); changes are stored only in the visitor's own
browser — nothing is sent anywhere.

## Demo data

All patients, doctors, appointments, rooms, invoices and figures are
**fictional sample data** for a made-up clinic ("Medora Clinic"),
dated 27 November 2026. The footer labels the page as demo data.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
