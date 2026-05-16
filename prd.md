PRODUCT REQUIREMENT DOCUMENT (PRD)
Helpdesk, Ticketing & Field Service Management System

🎯 1. OBJECTIVE
Membangun sistem:
* Helpdesk & ticketing
* Field service (onsite management)
* Performance tracking teknisi
* Customer feedback (rating & review)
Dengan tujuan:
* Meningkatkan efisiensi operasional
* Transparansi pekerjaan
* Data-driven decision

👥 2. USER ROLES
1. Customer
* Buat ticket
* Tracking status
* Approve BA
* Beri rating
2. Admin / Dispatcher
* Assign ticket
* Manage SPK
* Schedule teknisi
* Monitor SLA
3. Teknisi
* Handle ticket
* Submit BA
* Update progress
4. Super Admin
* Monitoring global
* Config system
* Analytics

🔁 3. END-TO-END FLOW
Ticket Created
→ Triage & Assign
→ Remote Handling
→ (If fail) Create SPK
→ Schedule Teknisi (Calendar)
→ Onsite Execution
→ Submit BA
→ Customer Approval
→ Send Rating Link
→ Rating Submitted
→ Close Ticket
→ Update Performance Engine

🧩 4. CORE MODULES
4.1 Ticket Management
* Create / update / assign
* Priority & SLA
* Status lifecycle

4.2 SPK (Work Order)
* Generate dari ticket
* Assign teknisi
* Schedule

4.3 BA (Berita Acara)
* Hasil pekerjaan
* Upload foto
* TTD digital

4.4 Calendar & Scheduling
* View per teknisi
* Conflict detection
* Availability tracking

4.5 Technician Profile & Performance
* KPI tracking
* Difficulty scoring
* Rating aggregation

4.6 Rating & Feedback System
* Auto trigger
* Customer review
* Sentiment data

🖥️ 5. UI / UX DESIGN STRUCTURE
5.1 Dashboard (Admin)
Widgets:
* Total ticket (Open / Closed)
* SLA performance
* Teknisi availability
* Onsite vs Remote

5.2 Ticket List
Columns:
* Ticket ID
* Customer
* Priority
* Status
* Assigned
* SLA timer

5.3 Ticket Detail Page
Sections:
* Detail issue
* Timeline activity
* Assigned teknisi
* SPK (if any)
* BA
* Rating

5.4 Calendar View
Mode 1: Time View
* Weekly calendar
* SPK blocks
Mode 2: Resource View
Teknisi A | 09:00 - 12:00 | 13:00 - 17:00
Teknisi B | Available

5.5 Technician Profile UI
Header:
* Nama
* Role
* Rating ⭐
* Score
Tabs:
1. Overview
2. Performance
3. Schedule
4. Reviews

5.6 Rating Page (Customer)
Simple UI:
* ⭐⭐⭐⭐⭐
* Comment box
* Submit button

🧠 6. BUSINESS LOGIC
6.1 Status Rules
* Tidak bisa CLOSE tanpa BA (onsite)
* Tidak bisa SPK tanpa assign
* Auto escalate SLA

6.2 Difficulty System
* Easy (1)
* Medium (2)
* Hard (3)
* Critical (5)

6.3 Performance Formula
Performance Score =
(40% Difficulty Score)
+ (20% SLA)
+ (20% Rating)
+ (20% Efficiency)

6.4 Rating Trigger
* Trigger setelah:
    * BA approved
* Kirim via:
    * WhatsApp
    * Email

🗄️ 7. DATABASE DESIGN (CORE)
7.1 USERS
id
name
email
role (customer/admin/technician)
phone

7.2 TICKETS
id
ticket_code
customer_id
title
description
priority
status
difficulty_level
assigned_to
created_at
resolved_at

7.3 SPK (WORK ORDERS)
id
ticket_id
spk_number
technician_id
start_time
end_time
status
location

7.4 BA (BERITA ACARA)
id
spk_id
description
photo_url
customer_signature
approved_at

7.5 SCHEDULES
id
technician_id
spk_id
start_time
end_time
status

⭐ 8. RATING SYSTEM (DETAIL)
8.1 RATINGS
id
ticket_id
technician_id
customer_id
rating (1-5)
comment
created_at

8.2 RATING TOKENS
id
ticket_id
token
expired_at
is_used

🔗 RELASI
Ticket → SPK → Teknisi
Ticket → Rating → Teknisi
SPK → BA
Teknisi → Schedule

📊 9. PERFORMANCE ENGINE TABLE
TECHNICIAN_STATS
technician_id
total_spk
difficulty_score
avg_rating
sla_score
efficiency_score
final_score

⚙️ 10. API STRUCTURE (SIMPLE)
Ticket
* POST /tickets
* GET /tickets
* GET /tickets/:id

SPK
* POST /spk
* GET /spk/:id

Rating
* GET /rating/:token
* POST /rating/submit

🔥 11. OVERPOWER FEATURES (DIFFERENTIATOR)
1. Auto Technician Recommendation
* Berdasarkan:
    * Skill
    * Availability
    * Performance

2. Smart Scheduling
* Auto assign optimal slot

3. SLA AI Alert
* Prediksi telat sebelum terjadi

4. Heatmap Teknisi
* Area kerja paling aktif

5. Sentiment Analysis
* Komentar diolah jadi insight

6. Leaderboard Teknisi
* Ranking bulanan

7. WhatsApp Automation
* Ticket update
* SPK notif
* Rating request

8. Multi Client / Multi Tenant
* Bisa jadi SaaS

📈 12. ANALYTICS
* Ticket trend
* SLA compliance
* Customer satisfaction
* Teknisi performance

🚀 13. TECH STACK (REKOMENDASI)
Backend:
* Node.js / NestJS
Frontend:
* Next.js
DB:
* PostgreSQL
Realtime:
* WebSocket
Notif:
* WhatsApp API

💡 PENUTUP (STRATEGIC INSIGHT)
Dengan struktur ini:
* Kamu tidak lagi bikin “helpdesk”
* Tapi:→ Field Service Management Platform→ Bisa dijual sebagai SaaS

