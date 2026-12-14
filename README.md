# Hotel

A full-stack hotel management project covering the everyday operations of a hotel: the reception, the guests and the manager/admin.

The goal is to make hotel services more comfortable and accessible, not only for guests but also for the staff who serve them.

## Features

### Staff side

An admin panel lets the admin create accounts for staff members and control what each of them is allowed to do. For example, a receptionist can make a booking for a guest, cancel a guest's booking, and so on.

| Role | What they can do |
| --- | --- |
| Admin | Manage users and rooms, plus everything below |
| Receptionist | Create and cancel bookings, check guests in and out, manage guests |
| Housekeeping | Staff access to the system |

- Role-based permissions enforced on the API
- Booking lifecycle: confirmed, checked in, checked out, cancelled, no show
- Double-booking protection and room availability search
- Rooms with block and floor fields, plus a CSV import command
- First-run setup page that creates the initial admin account

### Guest side

A guest can:

- Look at each room, browse its photos and choose the one they like
- Search rooms available for their dates
- Read general information about the hotel and see what entertainment and activities are available
- Browse the gallery and find the hotel's contact details

The guest site is responsive, works on mobile and is available in English (default) and Georgian. The language can be switched from the header (EN / KA) and the choice is remembered.

> **Note: guests cannot book online yet.** A booking is completed through a payment, and I have not integrated a payment system because I don't have an agreement with any bank. For now I left this option out on purpose, so bookings are made by the reception staff. Everything else in the booking flow (availability search, check-in/out, cancellation) is already in place, so adding online payment later only means connecting a payment provider.

All of this makes communication with the hotel easier for everyone.

## Live demo

**Live demo: https://hotel-demo-nkdk.netlify.app**

The API is hosted on Render's free plan, so the first request after a period of inactivity can take about 50 seconds while the server wakes up.

The demo database is reset whenever the server restarts, so any changes you make are temporary. Sample accounts (password for all: `demo12345`):

| Role | Email |
| --- | --- |
| Admin | admin@demo.com |
| Receptionist | reception@demo.com |
| Housekeeping | housekeeping@demo.com |
| Guest | nino@demo.com |

The staff panel is at `/staff`.

## Tech stack

- **Backend:** Python, Django, Django REST Framework, JWT authentication (SimpleJWT), SQLite
- **Frontend:** React, Vite, React Router, a small custom i18n layer (`frontend/src/i18n/`)

## Getting started

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py import_rooms data/rooms.csv   # optional: load sample rooms
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

On the first launch, open the setup page to create the admin account, then log in and create staff accounts from the users page.

### Tests

```bash
cd backend
python manage.py test
```
