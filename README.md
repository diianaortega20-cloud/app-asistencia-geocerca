
# Geofence Attendance App

## Project Overview

The Geofence Attendance App is a mobile application designed to manage student attendance through real-time geolocation and geofencing.

The system allows teachers to define authorized geographical areas and students to register their attendance when they are located within those areas.

The application integrates device sensors, context-dependent behavior, local persistence, offline attendance registration, automatic synchronization, and remote data management.

It follows a client-server architecture using Ionic, Angular, TypeScript, Capacitor, PHP, and MySQL.

## Main Features

- User authentication and role-based functionality.
- Student registration.
- Classroom creation and consultation.
- Configurable geographical attendance areas.
- Real-time GPS tracking.
- Geofence validation using the Haversine formula.
- GPS accuracy validation.
- Network connectivity monitoring.
- Device orientation and digital compass.
- Context-dependent application behavior.
- Local classroom caching.
- Offline attendance registration.
- Automatic synchronization after connection recovery.
- Attendance history.
- Location permission management.
- Frontend and backend error handling.
- Duplicate attendance prevention.
- Android application deployment.

## Technologies

| Technology | Version / Description |
|---|---|
| Ionic | 9 |
| Angular | 22.2.5 |
| TypeScript | 6.0 |
| Capacitor | 8.6.2 |
| Capacitor Geolocation | 8.2.4 |
| Capacitor Network | 8.0.1 |
| PHP | Backend development |
| MySQL | Relational database |
| Apache / XAMPP | Local backend server |
| localStorage | Local persistence |
| DeviceOrientationEvent | Device orientation |
| Android Studio | Android deployment |
| Vitest | Unit testing |
| Playwright | End-to-end testing |
| Git and GitHub | Version control |
| Postman | REST API testing |

## System Architecture

The application follows a client-server architecture composed of three main layers.

### Client Layer

The mobile application is responsible for:

- User interface and navigation.
- Geolocation and device sensor integration.
- Context rule evaluation.
- Local data persistence.
- Offline attendance management.
- Communication with the REST API.

### Server Layer

The PHP REST API is responsible for:

- User authentication.
- Classroom management.
- Attendance processing.
- Request validation.
- Server-side distance calculation.
- Duplicate attendance prevention.
- Database communication.

### Database Layer

MySQL provides centralized persistence for users, classrooms, and attendance records.

The mobile application communicates with the backend through HTTP requests and JSON responses.

```mermaid
flowchart TD
    U[Teacher / Student] --> APP

    subgraph Client["Mobile Application"]
        APP[Ionic + Angular + TypeScript]
        SENSOR[GPS / Network / Orientation]
        RULES[Context Rule Engine]
        LOCAL[(Local Storage)]
        SYNC[Automatic Synchronization]

        SENSOR --> RULES
        APP <--> RULES
        APP <--> LOCAL
        LOCAL --> SYNC
        SENSOR --> SYNC
    end

    subgraph Server["Apache / XAMPP"]
        API[PHP REST API]
        AUTH[Authentication]
        CLASS[Classroom Management]
        ATT[Attendance Management]

        API --> AUTH
        API --> CLASS
        API --> ATT
    end

    APP <-->|HTTP / JSON| API
    SYNC --> API
    AUTH <--> DB
    CLASS <--> DB
    ATT <--> DB

    DB[(MySQL Database)]
```

## Repository Structure

```text
app-asistencia-geocerca/
│
├── android/
├── backend/
│   └── asistencia-api/
├── database/
├── e2e/
├── src/
│   └── app/
│       └── core/
├── angular.json
├── capacitor.config.ts
├── ionic.config.json
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vitest.config.mts
├── tsconfig.json
├── .gitignore
└── README.md
```

| Directory | Description |
|---|---|
| android/ | Native Android project and configuration. |
| backend/asistencia-api/ | PHP REST API implementation. |
| database/ | Database scripts and configuration files. |
| e2e/ | End-to-end testing files. |
| src/ | Ionic and Angular application source code. |
| src/app/core/ | Application services, utilities, configuration, and context rules. |

## Prerequisites

Before running the application, install the following tools:

- Node.js compatible with Angular 22.
- npm.
- Git.
- Ionic CLI.
- XAMPP with Apache and MySQL.
- Android Studio and Android SDK for mobile deployment.
- Java Development Kit compatible with the Android project.

Install the Ionic CLI globally:

```bash
npm install -g @ionic/cli
```

## Installation and Configuration

### 1. Clone the Repository

```bash
git clone https://github.com/diianaortega20-cloud/app-asistencia-geocerca.git
```

Navigate to the project directory:

```bash
cd app-asistencia-geocerca
```

### 2. Install Dependencies

```bash
npm ci
```

This command installs the project dependencies using the versions defined in the package lock file.

### 3. Configure the Backend

Open the XAMPP Control Panel and start:

- Apache
- MySQL

Copy the following repository directory:

```text
backend/asistencia-api/
```

Into the XAMPP web server directory:

```text
C:\xampp\htdocs\asistencia-api
```

The backend should be accessible through:

```text
http://localhost/asistencia-api/
```

Review the PHP database connection configuration and ensure that the database credentials match the local MySQL environment.

### 4. Configure the Database

Open phpMyAdmin:

```text
http://localhost/phpmyadmin/
```

Create the database if it is not automatically created by the provided SQL script:

```text
asistencia_geocerca
```

Import the corresponding SQL script from the repository's `database/` directory.

The main database tables are:

| Table | Description |
|---|---|
| usuarios | User information, authentication, and roles. |
| salones | Classroom information, coordinates, and geofence radius. |
| asistencias | Student attendance records. |

### 5. Configure the API URL

Open the frontend configuration file:

```text
src/app/core/config.ts
```

Update the API base URL according to the development environment.

For local browser testing:

```text
http://localhost/asistencia-api
```

For physical Android device testing:

```text
http://YOUR_COMPUTER_IP/asistencia-api
```

Replace `YOUR_COMPUTER_IP` with the local IPv4 address of the computer running XAMPP.

On Windows, the IP address can be obtained using:

```bash
ipconfig
```

The Android device and the backend computer must be connected to the same local network during local development.

Ensure that the firewall allows communication with Apache.

## Running the Application

Start the development server:

```bash
ionic serve
```

The application is normally available at:

```text
http://localhost:8100
```

Alternatively, use the Angular development server:

```bash
npm start
```

Apache and MySQL must remain running while testing backend-dependent functionality.

## User Roles

### Teacher

Teachers can:

- Authenticate into the application.
- Create classrooms.
- Register classroom geographical coordinates.
- Configure the authorized geofence radius.
- Consult available classrooms.
- View student attendance records.

### Student

Students can:

- Register an account.
- Authenticate into the application.
- Consult available classrooms.
- Select a classroom.
- View geographical coordinates and GPS accuracy.
- Calculate the distance to the selected classroom.
- Register attendance inside the authorized area.
- Register attendance offline.
- Synchronize pending attendance records.
- Consult attendance history.
- Use the compass for geographical orientation.

## REST API

The backend implements a PHP REST API that provides communication between the mobile application and the MySQL database.

The main API operations include:

| Operation | Description |
|---|---|
| Authentication | Validates user credentials. |
| Student registration | Creates student accounts. |
| Classroom creation | Registers classrooms and geofence information. |
| Classroom retrieval | Returns available classrooms. |
| Attendance registration | Validates and stores attendance records. |
| Attendance history | Retrieves previously registered attendance. |

The API uses JSON for data exchange and HTTP status codes to communicate request results.

### HTTP Status Codes

| Code | Description |
|---|---|
| 201 | Resource successfully created. |
| 204 | Successful request without response content. |
| 400 | Invalid request or malformed JSON. |
| 401 | Authentication required. |
| 403 | Operation not authorized. |
| 405 | HTTP method not allowed. |
| 422 | Missing or invalid required information. |

Protected operations require a valid authentication token.

## Geolocation and Geofencing

The application uses the Capacitor Geolocation plugin to obtain:

- Latitude.
- Longitude.
- GPS accuracy.
- Current geographical position.

The Haversine formula calculates the distance between the student's location and the classroom's registered coordinates.

Attendance registration is allowed when the calculated distance is within the authorized classroom radius and the remaining context conditions are valid.

The geographical distance is independently validated by the PHP backend before attendance is stored.

## Device Sensors

### GPS

Provides geographical coordinates and location accuracy for geofence validation.

### Network Monitoring

The Capacitor Network plugin detects the current connection type and monitors connectivity changes.

| Connection | Visual Indicator |
|---|---|
| Wi-Fi | Green |
| Mobile data | Blue |
| No connection | Red |

The application uses `Network.getStatus()` and the `networkStatusChange` event to update its behavior.

### Device Orientation

The application uses the DeviceOrientationEvent Web API to obtain orientation information.

The compass calculates the direction toward the selected classroom using device heading and geographical bearing.

Depending on the device, orientation information may be derived from the magnetometer, accelerometer, and gyroscope.

## Context-Dependent Behavior

The application evaluates three context variables:

| Variable | Possible Values |
|---|---|
| Geographical zone | Inside / Outside |
| Network connection | Wi-Fi / Mobile data / No connection |
| GPS accuracy | Good / Poor |

GPS accuracy is classified as follows:

- Good: 150 meters or less.
- Poor: Greater than 150 meters.

The context rule engine is implemented in:

```text
src/app/core/reglas.ts
```

The `evaluarReglas(contexto)` function determines the appropriate application behavior.

### Context Rules

| Rule | Conditions | Behavior |
|---|---|---|
| R1 | Inside, connected, good GPS accuracy | Online attendance registration. |
| R2 | Inside, offline, good GPS accuracy | Local attendance registration. |
| R3 | Outside, good GPS accuracy | Attendance blocked and navigation assistance displayed. |
| R4 | Poor GPS accuracy | Attendance blocked until accuracy improves. |

### Rule Priority

```text
R4 → R3 → R2 → R1
```

The application prioritizes GPS accuracy and geographical restrictions before evaluating network connectivity.

## Local Persistence

The application uses `localStorage` to maintain:

- Cached classroom information.
- Pending offline attendance records.

The classroom cache allows previously retrieved classrooms to remain accessible during temporary connectivity interruptions.

Pending attendance records remain stored locally until they can be submitted to the backend.

## Offline Operation and Synchronization

When network connectivity is unavailable, the application evaluates whether offline attendance registration is permitted.

If the student is inside the geofence and GPS accuracy is acceptable, the attendance record is saved locally.

When connectivity is restored, the application automatically attempts to synchronize pending records with the PHP REST API.

The backend validates the submitted information and prevents duplicate attendance records.

```mermaid
flowchart TD
    A[Attendance Request] --> B{Valid Location and GPS Accuracy?}
    B -->|No| C[Block Registration]
    B -->|Yes| D{Network Available?}
    D -->|Yes| E[Submit to REST API]
    D -->|No| F[Save Locally]
    F --> G[Pending Attendance]
    G --> H[Connection Restored]
    H --> E
    E --> I[Server Validation]
    I --> J{Accepted?}
    J -->|Yes| K[(MySQL Database)]
    J -->|No| L[Handle Server Response]
```

## Permission Management

The Android application requests location permissions before accessing geographical information.

The following permissions are configured in AndroidManifest.xml:

```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

The application handles permission acceptance and rejection.

When location access is denied, the user receives an explanatory message.

Device orientation availability and platform-specific permission requirements are also considered.

## Error Handling

The application handles different error conditions, including:

- Location permission denied.
- Location services unavailable.
- GPS acquisition timeout.
- Poor geographical accuracy.
- Unsupported device orientation.
- Network connectivity interruptions.
- Invalid API requests.
- Invalid authentication tokens.
- Missing required information.
- Attendance outside the authorized area.
- Duplicate attendance records.

Validation is implemented in both the mobile application and the backend.

## Android Deployment

The repository includes the native Android project.

### 1. Build the Application

```bash
ionic build
```

### 2. Synchronize Capacitor

```bash
npx cap sync android
```

### 3. Open Android Studio

```bash
npx cap open android
```

### 4. Generate the APK

In Android Studio, use the Build menu to generate an Android APK.

The generated debug APK is normally located at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### 5. Install the Application

Transfer the APK to an Android device and install it.

For local backend testing:

- Start Apache and MySQL.
- Connect the computer and Android device to the same network.
- Verify the API base URL.
- Enable location services.
- Grant the required location permissions.

The Android configuration permits HTTP communication for local development.

## Testing

The project includes unit testing and end-to-end testing configurations.

### Unit Tests

Run the unit tests:

```bash
npm run test:unit
```

Run unit tests in watch mode:

```bash
npm run test:unit:watch
```

### End-to-End Tests

Install the Playwright browsers if required:

```bash
npx playwright install
```

Run end-to-end tests:

```bash
npm run test:e2e
```

### Complete Test Suite

```bash
npm test
```

### Code Quality Validation

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

## Functional Testing

The application was evaluated through the following documented testing activities:

| Test | Expected Behavior |
|---|---|
| Online attendance | Attendance is submitted to the backend. |
| Offline attendance | Attendance is stored locally. |
| Connection recovery | Pending records are synchronized. |
| Outside geofence | Attendance registration is blocked. |
| Poor GPS accuracy | Attendance registration is blocked. |
| Location permission accepted | GPS functionality becomes available. |
| Location permission denied | An explanatory error message is displayed. |
| Network changes | Connection information is updated. |
| Compass orientation | Direction toward the classroom is displayed. |
| Invalid authentication | Protected requests are rejected. |
| Invalid JSON | The API returns an appropriate error response. |
| Duplicate attendance | Repeated attendance registration is prevented. |

Testing activities included Postman, Chrome DevTools, unit tests, and physical Android device testing.

## Security and Validation

The system implements the following security and validation mechanisms:

- Password hashing using bcrypt.
- Token-based authentication.
- Role-based functionality.
- Protected backend operations.
- Required field validation.
- HTTP method validation.
- JSON request validation.
- Server-side geofence verification.
- Duplicate attendance prevention.

The database is accessed exclusively through the backend API.

The current local development environment uses HTTP communication. A production deployment should use HTTPS, secure credential management, and appropriate server configuration.

Geolocation validation verifies the coordinates reported by the device but does not independently guarantee that those coordinates cannot be manipulated.

## Troubleshooting

| Problem | Recommended Solution |
|---|---|
| Application cannot connect to the backend | Verify that Apache and MySQL are running. |
| Android device cannot access the API | Check the local IP address, network connection, and firewall configuration. |
| Database connection error | Verify the database name and PHP connection credentials. |
| GPS location unavailable | Enable location services and grant location permissions. |
| Poor GPS accuracy | Move to an open area and wait for a more accurate reading. |
| Compass unavailable | Verify device orientation support and permissions. |
| Classrooms unavailable offline | Retrieve classroom information while connected before testing offline operation. |
| Attendance remains pending | Verify that the network connection and backend server are available. |
| Android application does not reflect recent changes | Rebuild the application and synchronize Capacitor. |

## AI-Assisted Development

Artificial intelligence was used as a supporting tool throughout the development process.

AI assistance contributed to:

- Application architecture design.
- Technology research.
- Frontend and backend implementation.
- Geolocation integration.
- Context rule design.
- Device sensor integration.
- Offline persistence.
- Automatic synchronization.
- Error identification and correction.
- Testing and code auditing.

AI-generated code was reviewed, integrated, corrected, and validated through practical testing.

### Development Log

| Stage | AI Contribution | Validation |
|---|---|---|
| Initial development | Application structure and implementation guidance. | Frontend and backend integration. |
| Geolocation | Distance calculation and location services. | GPS and geofence testing. |
| Device sensors | Network and orientation integration. | Physical device testing. |
| Context rules | Rule definition and priority evaluation. | Unit and functional testing. |
| Offline operation | Local persistence and synchronization. | Disconnection and recovery testing. |
| Code auditing | Error identification and correction. | Code review and repeated testing. |
| Android deployment | Capacitor and APK configuration. | Physical device installation. |

## Version Control

The project uses Git for source code version control and GitHub for repository hosting.

The repository maintains the application source code, backend implementation, database files, Android configuration, and testing files.

Generated dependencies, temporary files, and build artifacts are excluded through the `.gitignore` configuration.

Repository:

https://github.com/diianaortega20-cloud/app-asistencia-geocerca

## Project Information

**Project:** Geofence Attendance App

**Institution:** Universidad Politécnica de Durango

**Academic Program:** Software Engineering

**Project Type:** Academic Mobile Application

**Platform:** Android and Web Development Environment
