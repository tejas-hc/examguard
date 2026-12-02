# ExamGuard — University Examination Integrity Simulation

## Run the application
1. Extract `examguard.zip`.
2. Open `index.html` in a modern browser.
3. Sign in using one of the demo accounts below.

## Demo login accounts
- University Admin: `admin@examguard.demo` / `admin123`
- Invigilator / Staff: `staff@examguard.demo` / `staff123`

## University Admin features
- Configure university name, academic year and campus.
- Add individual student records (name, registration number, department, year/semester).
- Prevent duplicate registration numbers.
- Create examinations with subject, date, time, hall and seat capacity.
- Automatically allocate registered students to seats (up to the configured capacity and 80-seat sample hall).
- View and search student records; remove records.

## Invigilator / Staff features
- Staff-only login and dashboard.
- View the examination seating plan and allocated student details.
- Generate random simulated malpractice alerts.
- Red highlight for active alerts and green for resolved alerts.
- Acknowledge and resolve alert actions.
- Alert history and simulation engine online/offline control.

## Data and demo limitations
Data is stored locally in the browser using `localStorage`. This is a front-end demonstration, not a production authentication system or shared university database. The login credentials are demo-only. Alerts are randomly generated in JavaScript. The app does not use cameras, microphones, sensors, student devices or real-time surveillance, and it does not detect actual malpractice.
