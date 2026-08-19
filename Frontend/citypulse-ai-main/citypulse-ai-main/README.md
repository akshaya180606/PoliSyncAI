# CityPulse AI

Build a complete, polished, responsive, hackathon-ready web application prototype called:

============================================================
POLISYNC AI
AI-POWERED URBAN OPERATING SYSTEM
============================================================

TAGLINE:
"One Intelligent Platform. Every City Service Connected."

IMPORTANT:
This is NOT a landing page.

Build a functional multi-page web application prototype that demonstrates an intelligent urban governance platform.

The prototype must include working:
- Authentication
- Role-based dashboards
- AI City Companion
- Citizen incident reporting
- AI incident analysis
- Incident management
- GIS city map
- Emergency coordination
- Ambulance tracking
- Hospital availability
- Traffic intelligence
- Environmental monitoring
- Notifications
- Analytics
- Administration

Use realistic mock data for the prototype.

The frontend should be structured so a Spring Boot backend, PostgreSQL/PostGIS database, AI services, and real APIs can be integrated later.

============================================================
1. PRODUCT VISION
============================================================

PoliSync AI is a unified AI + GIS platform for intelligent urban governance.

It connects:

Citizens
Police
Traffic Department
Hospitals
Ambulance Teams
Municipal Departments
Environmental Departments
Disaster Management
City Administration

The core concept is:

CITIZEN REPORT
       ↓
AI ANALYSIS
       ↓
INCIDENT CLASSIFICATION
       ↓
GIS LOCATION INTELLIGENCE
       ↓
PRIORITY ASSESSMENT
       ↓
DEPARTMENT ASSIGNMENT
       ↓
RESPONSE
       ↓
REAL-TIME TRACKING
       ↓
CITIZEN NOTIFICATION
       ↓
ANALYTICS

The application should feel like ONE unified urban operating system, not a collection of unrelated dashboards.

============================================================
2. TARGET USERS / ROLES
============================================================

Implement these roles:

1. Citizen
2. Police Officer
3. Traffic Officer
4. Municipal Officer
5. Hospital Administrator
6. Ambulance Driver
7. Environmental Officer
8. Disaster Management Officer
9. City Commissioner
10. System Administrator

The UI and navigation should change according to the logged-in role.

============================================================
3. TECHNOLOGY
============================================================

Frontend:

React
TypeScript
Tailwind CSS
shadcn/ui
Lucide React Icons

Maps:

Leaflet
React-Leaflet
OpenStreetMap

Charts:

Recharts

Use a clean component-based architecture.

For this prototype:

- Use realistic mock data.
- No backend is required initially.
- Use local state/localStorage where useful.
- Create service/API abstraction files so a backend can be connected later.
- Do not expose API keys.
- Do not create fake API keys.

Future backend integration should be possible with:

Spring Boot REST APIs
PostgreSQL
PostGIS
Python/FastAPI AI services
Gemini/OpenAI
WebSockets

============================================================
4. DESIGN DIRECTION
============================================================

Create a premium enterprise smart-city command platform.

Visual inspiration:

Microsoft Azure
Google Cloud
Palantir
Modern government command centers
Enterprise SaaS dashboards

The design must be:

Professional
Clean
Minimal
Trustworthy
Modern
Data-driven
Responsive

DO NOT make it:

Gaming-style
Cyberpunk
Neon-heavy
Overly futuristic
Student-project looking
Template-like

============================================================
5. COLOR SYSTEM
============================================================

Primary:
Deep Navy / Royal Blue

Secondary:
Cyan / Sky Blue

Success:
Green

Warning:
Amber

Critical:
Red

Background:
White / Very Light Gray

Use colors primarily to represent:

Status
Severity
Alerts
System state
Charts
Map markers

Use:

- subtle shadows
- rounded cards
- consistent spacing
- clean typography
- clear visual hierarchy

============================================================
6. GLOBAL APPLICATION SHELL
============================================================

After login, create a persistent application shell.

DESKTOP:

LEFT SIDEBAR

PoliSync AI logo

Overview
AI Companion
Incidents
Emergency
Traffic
Environment
GIS Map
Notifications
Analytics
Administration

Bottom:

Profile
Settings
Logout

TOP HEADER:

Page title
Global search
City selector
System status
Notification icon
User profile

Show:

"● System Operational"

MOBILE:

Use:
- collapsible sidebar
OR
- bottom navigation

Everything must be responsive.

============================================================
7. LOGIN / AUTHENTICATION
============================================================

Create a professional login page.

Title:

"Welcome to PoliSync AI"

Subtitle:

"Intelligent Urban Governance Platform"

Fields:

Email
Password

Buttons:

Login
Forgot Password
Create Account

Create demo accounts:

Citizen:
citizen@polisync.ai

Police:
police@polisync.ai

Traffic:
traffic@polisync.ai

Commissioner:
commissioner@polisync.ai

Admin:
admin@polisync.ai

Allow a DEMO ROLE selector for easy hackathon testing.

After login:

redirect to the appropriate dashboard.

Implement protected routes.

============================================================
8. CITIZEN DASHBOARD
============================================================

Create a polished citizen dashboard.

Header:

"Good Morning"

Subtitle:

"Your city, connected."

Top emergency button:

SOS / Emergency Assistance

Quick Actions:

Report Incident
AI Companion
Track Complaint
Find Hospital
Traffic Updates
Weather Alerts

Statistics:

My Active Reports
Resolved Reports
Nearby Incidents
Current AQI

Recent Reports:

Incident ID
Category
Location
Status
Date

Status:

Submitted
Under Review
Assigned
In Progress
Resolved

============================================================
9. AI CITY COMPANION
============================================================

Create a full conversational AI interface.

Title:

"PoliSync AI Companion"

Subtitle:

"Your intelligent city assistant"

Chat UI with:

User messages
AI responses
timestamps
typing indicator
suggested actions

Suggested prompts:

"Report an accident"
"Find the nearest hospital"
"Show traffic near me"
"Is there flooding nearby?"
"When will my complaint be resolved?"
"Find the nearest police station"
"Show waste collection schedule"

Example workflow:

USER:

"There is a large pothole near Gandhipuram."

AI:

"I can help report this issue. I detected this as a possible road-damage incident. Would you like to submit it with your current location?"

Buttons:

Use Current Location
Add Photo
Report Issue

The AI interface must connect to the Incident Reporting workflow.

============================================================
10. INCIDENT REPORTING
============================================================

Create:

"Report an Incident"

Categories:

Accident
Fire
Flood
Road Damage
Garbage Overflow
Water Leakage
Fallen Tree
Other

Fields:

Title
Description
Category
Severity
Photo Upload
Location

Severity:

Low
Medium
High
Critical

Buttons:

Use Current Location
Upload Image
Submit Incident

After submission:

Generate a mock incident ID.

Example:

INC-2026-00124

Show:

Incident Submitted

AI Classification:
Road Damage

AI Confidence:
94%

AI Priority:
High

Assigned Department:
Municipal Corporation

Location:
Gandhipuram

Status:
Submitted

Buttons:

Track Incident
View on Map

============================================================
11. AI INCIDENT INTELLIGENCE
============================================================

Inside the incident detail page create:

"AI Incident Intelligence"

Display:

Classification
Confidence
Priority
Recommended Department
Reason
Recommended Action

Example:

Classification:
Road Damage

Confidence:
94%

Priority:
HIGH

Recommended Department:
Municipal Corporation

AI Recommendation:

"Dispatch the nearest municipal maintenance team."

Nearby Resources:

Maintenance Team 1
Police Unit 3
Traffic Unit 2

Make this visually distinct as an AI decision-support panel.

============================================================
12. INCIDENT MANAGEMENT
============================================================

Create an officer dashboard.

KPI cards:

Total Incidents
Active Incidents
Critical Incidents
Resolved Today
Average Response Time

Main table:

ID
Type
Location
Severity
Status
Department
Time
Action

Filters:

Category
Severity
Status
Department
Date

Search incidents.

Click an incident.

Open detailed incident panel/page.

Show:

Incident information
Location
Photo
AI classification
AI priority
Assigned department
Timeline
Officer notes

Status workflow:

Submitted
↓
Under Review
↓
Assigned
↓
In Progress
↓
Resolved

Allow officers to update the status.

============================================================
13. GIS CITY COMMAND CENTER
============================================================

THIS IS ONE OF THE MOST IMPORTANT SCREENS.

Create a large interactive Leaflet map.

Title:

"City Intelligence Map"

Map layers:

Incidents
Hospitals
Police Stations
Ambulances
Traffic
Flood Zones
Waste Zones
Environmental Alerts

Use realistic mock coordinates.

Markers must be clickable.

Popup:

Name
Type
Status
Severity
Details

Map controls:

Zoom
Search
Current Location
Layers

Map legend:

Critical
High
Medium
Low
Emergency Unit
Hospital
Police
Traffic

Right-side panel:

Active Incidents
Emergency Units
Hospitals
Traffic Alerts
Environmental Alerts

Clicking an incident should open its details.

============================================================
14. EMERGENCY COMMAND CENTER
============================================================

Create:

"Emergency Command Center"

Top KPIs:

Critical Emergencies
Active Responses
Available Ambulances
Available Hospitals

Main map:

Emergency incidents
Ambulances
Hospitals
Police units

Emergency cards:

Accident
Fire
Flood
Medical Emergency

Each card:

Location
Severity
Response Team
ETA
Status

Use severity colors.

============================================================
15. AMBULANCE TRACKING
============================================================

Create:

"Ambulance Operations"

Map:

Ambulance markers
Incident location
Hospital destination
Suggested route

Side panel:

AMB-102

Status:
En Route

ETA:
06 min

Destination:
City General Hospital

Show:

Current Location
Destination
Route

Button:

"Recommend Green Corridor"

On click show:

"AI recommends this route based on current traffic conditions."

Display estimated travel-time improvement using clearly labeled DEMO/mock data.

============================================================
16. HOSPITAL AVAILABILITY
============================================================

Create hospital cards.

Example:

City General Hospital

Emergency:
Available

Beds:
12

ICU:
4

Ambulance:
Available

Actions:

View Details
Select Hospital

Show hospitals on GIS map.

============================================================
17. TRAFFIC INTELLIGENCE
============================================================

Create:

"Traffic Intelligence"

Large GIS map.

Traffic visualization:

Green = Low
Yellow = Moderate
Orange = Heavy
Red = Severe

KPIs:

Congested Zones
Average Speed
Active Traffic Incidents
Predicted Congestion

Create:

"Congestion Prediction"

Show:

Current
+15 min
+30 min
+60 min

Button:

"Recommend Alternate Route"

When clicked:

Show route recommendation on map.

============================================================
18. AI VEHICLE DETECTION
============================================================

Create a Computer Vision demonstration panel.

Title:

"AI Vehicle Detection"

Use a clearly labeled MOCK CCTV/demo frame.

Show bounding boxes for:

Cars
Buses
Motorcycles
Trucks

Statistics:

Vehicles Detected
Cars
Buses
Motorcycles
Traffic Density

Label clearly:

"Prototype / Demo Computer Vision"

Do not claim that this is a live CCTV feed.

============================================================
19. ENVIRONMENTAL MONITORING
============================================================

Create:

"Environmental Intelligence"

KPIs:

AQI
Temperature
Humidity
Rainfall
Flood Risk

Charts:

AQI Trend
Temperature Trend
Rainfall

Create environmental map layers:

Air Quality
Flood Risk
Weather Alerts

Example alert:

"Heavy rainfall detected. Flood risk elevated in Zone 4."

Show severity and timestamp.

============================================================
20. NOTIFICATION CENTER
============================================================

Create:

"Notifications"

Categories:

Emergency Alert
Incident Update
Traffic Advisory
Weather Warning
System Notification

Examples:

"INC-2026-00124 has been assigned to Municipal Corporation."

"Heavy traffic detected near Central Junction."

"Flood risk alert issued for Zone 4."

Actions:

Mark as Read
Clear All
Filter

Use notification badges throughout the application.

============================================================
21. ADMIN / CITY COMMISSIONER DASHBOARD
============================================================

Create a powerful:

"PoliSync Command Center"

This should be the most impressive dashboard.

Top KPIs:

Total Incidents
Active Emergencies
Response Rate
Resolved Cases
Traffic Congestion
AQI

Main city map.

Charts:

Incidents by Category
Incidents by Department
Response Time Trend
Resolution Trend
Traffic Trend

AI Governance Insights:

Example:

"Traffic congestion is increasing in Zone 3."

"3 high-priority incidents require immediate attention."

"Municipal response time increased during peak hours."

Buttons:

View Incident
View Department
Generate Report

============================================================
22. ANALYTICS
============================================================

Create:

"City Analytics"

Charts:

Incident Trends
Response Time
Department Performance
Complaint Resolution
Traffic Congestion
Environmental Trends

Filters:

Date
Department
Incident Type
Location

Add:

Export Report

For the prototype, export mock data as CSV if practical.

============================================================
23. SMART WASTE MANAGEMENT
============================================================

Create a smaller working module.

Show:

Waste Collection Zones
Collection Status
Overflow Alerts
Scheduled Pickups

Map:

Waste collection zones

Example:

"Overflow risk predicted for Zone 7."

Actions:

Schedule Pickup
View Zone
Assign Team

============================================================
24. ADMINISTRATION
============================================================

Create:

User Management
Role Management
System Configuration
Audit Logs

User table:

Name
Role
Department
Status
Last Login
Actions

Show role badges.

Roles:

Citizen
Police Officer
Traffic Officer
Municipal Officer
Hospital Administrator
Ambulance Driver
Environmental Officer
Disaster Management Officer
City Commissioner
System Administrator

============================================================
25. GLOBAL SEARCH
============================================================

Implement global search.

Search for:

Incident ID
Location
Hospital
Department
Citizen
Officer

Show categorized search results.

============================================================
26. DEMO DATA
============================================================

Use realistic Indian smart-city demo data.

Primary demo city:

Coimbatore

Use locations such as:

Gandhipuram
RS Puram
Ukkadam
Saibaba Colony
Avinashi Road

Create sample incidents:

INC-001
Road Damage
High
Gandhipuram

INC-002
Accident
Critical
Avinashi Road

INC-003
Garbage Overflow
Medium
RS Puram

INC-004
Waterlogging
High
Ukkadam

INC-005
Fallen Tree
Medium
Saibaba Colony

Clearly label data as DEMO where appropriate.

============================================================
27. COMPLETE CITIZEN INCIDENT DEMO WORKFLOW
============================================================

THIS WORKFLOW MUST ACTUALLY WORK.

Step 1:

Login as Citizen.

Step 2:

Open AI Companion.

Step 3:

User enters:

"There is a large pothole near Gandhipuram."

Step 4:

AI responds and identifies:

Category:
Road Damage

Step 5:

Click:

"Report this Issue"

Step 6:

Incident form opens with:

Category:
Road Damage

Location:
Gandhipuram

Description:
Prefilled from conversation

Step 7:

Submit.

Step 8:

Generate:

INC-2026-00124

Step 9:

Show AI analysis:

Priority:
High

Department:
Municipal Corporation

Step 10:

Incident appears in Incident Management.

Step 11:

Login as Municipal Officer.

Step 12:

Open incident.

Step 13:

Assign maintenance team.

Step 14:

Change status:

Submitted
→ Assigned
→ In Progress
→ Resolved

Step 15:

Login as Citizen.

Step 16:

Show updated complaint status.

Step 17:

Display notification:

"Your complaint INC-2026-00124 has been resolved."

This should feel like a real end-to-end product.

============================================================
28. EMERGENCY DEMO WORKFLOW
============================================================

Create a second complete demo.

Citizen reports:

"Accident on Avinashi Road."

AI identifies:

Type:
Accident

Priority:
Critical

GIS:

Shows incident location.

System:

Finds nearest ambulance.

System:

Shows nearby hospitals.

AI:

Recommends an optimized route.

Emergency Dashboard:

Shows ambulance response.

Citizen:

Receives live status updates.

============================================================
29. REAL-TIME SIMULATION
============================================================

Simulate real-time events.

Examples:

New Incident
Emergency Alert
Ambulance Status Changed
Traffic Alert
Complaint Resolved

Use:

Toast notifications
Live counters
Status badges
Animated status indicators

Keep animations subtle and professional.

============================================================
30. STATES
============================================================

Every major module should have:

Loading state
Empty state
Error state
Success state

Examples:

"No active incidents."

"Unable to load traffic data."

"AI service temporarily unavailable."

"Incident submitted successfully."

============================================================
31. RESPONSIVE DESIGN
============================================================

The application must work on:

Desktop
Laptop
Tablet
Mobile

Requirements:

No horizontal scrolling.

Responsive cards.

Responsive tables.

Responsive charts.

Responsive maps.

Mobile-friendly forms.

============================================================
32. ACCESSIBILITY
============================================================

Implement:

Keyboard navigation
Accessible labels
Good color contrast
Visible focus states
ARIA labels where appropriate

============================================================
33. SECURITY UI
============================================================

Show:

Role-based navigation
Protected routes
Login/logout
Session state
Permission-aware navigation

This is a frontend prototype, so do not make false claims about production-grade security.

============================================================
34. ARCHITECTURE FOR FUTURE BACKEND
============================================================

Keep frontend code modular.

Recommended structure:

src/
  components/
  pages/
  layouts/
  services/
  hooks/
  context/
  data/
  types/
  utils/

Create mock service modules such as:

incidentService
emergencyService
trafficService
environmentService
notificationService
analyticsService
authService

The mock services should later be replaceable with REST API calls.

============================================================
35. ROUTES
============================================================

Create routes:

/login
/register

/citizen
/ai-companion
/report-incident
/my-incidents

/incidents
/incidents/:id

/emergency
/ambulances
/hospitals

/traffic
/vehicle-detection

/environment

/gis

/notifications

/analytics

/admin
/admin/users
/admin/roles
/admin/audit-logs

============================================================
36. PRIORITY PAGES
============================================================

The five most impressive screens should be:

1. POLISYNC COMMAND CENTER
2. GIS CITY INTELLIGENCE MAP
3. INCIDENT MANAGEMENT
4. AI CITY COMPANION
5. EMERGENCY COMMAND CENTER

These are the screens that will be shown during the hackathon demo.

============================================================
37. IMPORTANT UX PRINCIPLE
============================================================

The platform must NOT feel like separate applications.

All modules should share consistent data.

For example:

Incident
→ AI Analysis
→ GIS Location
→ Department Assignment
→ Emergency Response
→ Notification
→ Analytics

A newly created incident should appear in the appropriate dashboards.

Status changes should update the relevant citizen view.

Notifications should reflect actual demo actions.

============================================================
38. DO NOT DO THESE THINGS
============================================================

Do NOT:

- Create only a landing page.
- Generate disconnected static pages.
- Use Lorem Ipsum.
- Use random placeholder text.
- Create buttons that do nothing.
- Use fake API keys.
- Claim live AI when using mock AI.
- Claim live CCTV when using mock CCTV.
- Claim real-time government data.
- Use excessive neon colors.
- Use excessive gradients.
- Make every page look identical.
- Overload every page with cards.
- Use unnecessary animations.
- Use unrealistic statistics inside the application.

Clearly distinguish DEMO/MOCK data from real integrations.

============================================================
39. FINAL QUALITY REQUIREMENTS
============================================================

Before finishing the implementation:

Check that:

- Application starts successfully.
- No broken routes.
- Navigation works.
- Login works.
- Role switching works.
- Forms work.
- Incident creation works.
- AI Companion connects to incident reporting.
- Incident status updates work.
- Notifications work.
- GIS map renders.
- Markers are clickable.
- Charts render.
- Emergency workflow works.
- Traffic dashboard works.
- Environmental dashboard works.
- Admin dashboard works.
- Mobile layout works.
- Mock data remains consistent across modules.

============================================================
40. FINAL PRODUCT EXPERIENCE
============================================================

The final result should feel like:

"Palantir-style city intelligence
+
Modern government command center
+
AI assistant
+
GIS platform
+
Citizen service platform"

The first dashboard should immediately communicate:

POLISYNC AI
Urban Command Center

with:

Active Incidents
Emergency Status
Traffic
Environmental Conditions
Live City Map
AI Recommendations

The user should immediately understand:

PROBLEM:
City services operate in silos.

SOLUTION:
PoliSync connects them through AI + GIS + real-time coordination.

IMPACT:
Faster response.
Better resource allocation.
Improved coordination.
More transparent citizen services.

Build this as a polished, functional, hackathon-ready FRONTEND PROTOTYPE.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4d5aaffb-be7b-48ae-a1e9-1f110ffc98ca).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
