SkillHub - Student Skills and Services Platform (M4 Final Delivery)
Course: BIT381 Web Development | Fall 2026-2027 | Group 4# (WWW.3M)
Yarmouk University - Faculty of Information Technology and Computer Science

1. HOW TO OPEN THE WEBSITE:
   - Extract BIT381_4_M4_Website.zip to any folder on your computer.
   - Double-click 'index.html' to open the home page in any modern web browser (Chrome, Edge, Firefox).
   - Use the top navigation bar to navigate across all 6 connected pages:
     * index.html (Home)
     * services.html (Browse Services)
     * service-details.html (Service Details & Smart Service Cost Estimator UI)
     * booking.html (Booking Request Form)
     * about.html (About Us & Scope)
     * contact.html (Contact Us Form)

2. INCLUDED FILES & ASSETS:
   - Root HTML5 files: index.html, services.html, service-details.html, booking.html, about.html, contact.html
   - css/style.css: Shared layout, form states and responsive media queries (900px and 600px)
   - images/: Custom PNG service illustrations (created by the team; no third-party assets)
   - js/script.js: Website JavaScript (one shared file, no libraries, no server)

3. FEATURES (all run in the browser only):
   - services.html: category filter buttons + keyword search (FR1, FR2); home page category links open the page already filtered
   - service-details.html?id=...: page content is filled from the SERVICES array (FR3);
     Smart Service Cost Estimator updates live (FR4)
   - booking.html: validation (name, 10-digit university ID, hours 1-20, future date),
     live cost, simulated confirmation message (FR5)
   - contact.html: validation and simulated confirmation message (FR6)

4. LIMITATIONS:
   - All data and prices (JOD) are fictional academic examples; no payments, accounts or database.
   - Nothing is stored or sent: submitted forms only show a confirmation message.
   - The booking reference counter restarts after a page reload.
   - If the browser has JavaScript disabled, pages show their static M2 content.
