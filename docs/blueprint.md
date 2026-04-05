# **App Name**: Ain-Aesthetics

## Core Features:

- Secure Role-Based Authentication: Firebase Authentication for user login with email/password and robust role management (Admin/Super Admin) to control access to specific application sections.
- Advanced Appointment Scheduling: Comprehensive booking form with patient information (name, phone, age), dynamic doctor/treatment selection from Firestore, automated cost calculation (treatment cost - discount), medical history input, and automatic unique appointment ID generation.
- AI-Powered Medical History Tool: An AI tool that assists staff in gathering patient medical history by suggesting relevant follow-up questions or common conditions based on initial medical input, improving data completeness.
- Intuitive Appointment Listing & Management: A powerful table view displaying all appointments with filtering (by date, doctor, treatment, ID, phone), actions for editing, deleting, marking as 'Done', and generating printable receipts.
- Dynamic Master Data Management: Dedicated interfaces for administrators to perform CRUD operations on 'Doctors' and 'Treatments' (including cost), ensuring up-to-date selectable options for appointments.
- Super Admin Financial Overview: An exclusive section for Super Admins to monitor business performance, showcasing total revenue and completed appointments over user-defined date ranges.
- Instant WhatsApp Confirmation Integration: Automatically generates and enables sending pre-filled appointment confirmation messages to patients via WhatsApp Web (Chrome) based on appointment details.

## Style Guidelines:

- Primary Color: A soft, deep violet (#9D6BCF), conveying professionalism and care without being overly stark. (HSL: 260, 45%, 55%).
- Background Color: A very light, desaturated lavender (#F7F3FA), ensuring a clean, modern canvas. (HSL: 260, 15%, 97%).
- Accent Color: A vibrant yet calming blue (#566ADA), providing clear highlights and call-to-action distinction. (HSL: 230, 70%, 55%).
- Headline and Body Font: 'Inter', a clean, modern, and highly legible sans-serif typeface, suitable for both display and longer text sections.
- Use simple, clean, and modern outline-style icons that maintain a minimalist aesthetic across the application.
- Emphasize a clean, card-based dashboard layout with prominent rounded-xl inputs and soft shadows to provide visual depth and a modern feel. Ensure full responsiveness for various screen sizes.
- Implement subtle animations for loading states, form submissions, and toast notifications to provide clear user feedback and enhance the perceived speed and responsiveness of the application.