# coCollect
# 🎓 Tuition Fee Collector (Dummy App)

A full-stack web application designed to simulate a fee collection system for tuition centers. This app demonstrates a role-based architecture (Admin/Student), WhatsApp reminder integration, and a mock payment flow.

> **Inspiration:** Modeled after the functionality of [CoFee.life](https://www.cofee.life/).

---

## 🛠️ Tech Stack

* **Frontend:** React.js, Axios, React Router
* **Backend:** Java Spring Boot (Maven)
* **Database:** MySQL (or H2 In-Memory for testing)
* **Notifications:** Twilio API (WhatsApp Sandbox)

---

## ✨ Features

### 1. 👨‍🏫 Admin (Teacher)
* **Secure Login:** Standard username/password authentication.
* **Dashboard:** View a list of all students and their fee statuses (Paid/Pending).
* **WhatsApp Reminders:** One-click button to trigger a real WhatsApp notification to the student using Twilio.

### 2. 👨‍🎓 Subscriber (Student)
* **Phone Number Login:** Simplified "Subscriber" login (no password required).
* **Fee Status:** View pending tuition fees.
* **Mock Payment:** Simulate a payment process (updates status to PAID instantly).

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites
* Java JDK 17 or higher
* Node.js & npm
* MySQL Server (optional, can use H2)
* Twilio Account (for WhatsApp features)

### 📥 1. Backend Setup (Spring Boot)

1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Configure `src/main/resources/application.properties`:
    ```properties
    # Database Config (MySQL Example)
    spring.datasource.url=jdbc:mysql://localhost:3306/tuition_db
    spring.datasource.username=root
    spring.datasource.password=yourpassword

    # Twilio Configuration
    twilio.account_sid=YOUR_TWILIO_SID
    twilio.auth_token=YOUR_TWILIO_AUTH_TOKEN
    twilio.phone_number=+14155238886
    ```
3.  Run the application:
    ```bash
    mvn spring-boot:run
    ```
    *The server will start on `http://localhost:8080`*

### 💻 2. Frontend Setup (React)

1.  Navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm start
    ```
    * The app will open at `http://localhost:3000`*

---

## 🧪 Testing the App (Dummy Data)

Once the app is running, use these credentials to test the flows:

### Admin Login (Teacher)
* **Username:** `admin`
* **Password:** `admin123`
* *Action:* Go to dashboard, find "Raju", click "Send Reminder".

### Student Login (Subscriber)
* **Phone Number:** `9876543210` (Ensure this mock user exists in your DB)
* *Action:* See pending fee of ₹500. Click "Pay Now".

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- |
