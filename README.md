# 🍽️ Home Kitchen

### Full Stack Restaurant Workflow & Order Management System

A modern full-stack restaurant workflow and food ordering platform built for cafés, restaurants, home kitchens, snack bars, and cloud kitchens.

Customers can browse menus, place orders, and track live order status in real time, while admins securely manage menus, orders, and restaurant workflows through a JWT-protected dashboard.

---

# 🚀 Features

## 👨‍🍳 Customer Features

- 🍔 Dynamic food menu from database
- 🔍 Search and category filtering
- 🛒 Add to cart functionality
- ➕ Increase / decrease item quantities
- 💰 Automatic total price calculation
- 📱 Responsive modern UI
- 🌙 Light / Dark theme support
- ⚡ Smooth animations with Framer Motion
- 📦 Real-time order tracking
- 🔄 Live order status updates

---

## 🔑 Admin Features

- 🔐 Secure JWT Admin Login
- 🧾 Protected Admin Dashboard
- 🍕 Add new food items
- ✏️ Update existing menu items
- ❌ Delete menu items
- 📋 Live orders management panel
- 📊 Real-time workflow monitoring
- 🔄 Update order statuses instantly

---

## 🔄 Live Order Workflow

Customer places order:

```text
PENDING
→ PREPARING
→ READY
→ DELIVERED
```

Customers can track order progress in real time without refreshing the page.

---

# 🔐 Security Features

- JWT Authentication
- Protected Backend APIs
- Route Authorization
- Token-based Admin Access
- Auto Logout on Unauthorized Access
- Secure Axios Interceptors

---

# 🛠️ Tech Stack

## Frontend

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62B)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwind-css&logoColor=38BDF8)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer&logoColor=blue)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge)

---

## Backend & Database

![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-2E7D32?style=for-the-badge&logo=spring-security&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON-web-tokens)
![Java](https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Hibernate](https://img.shields.io/badge/Hibernate-59666C?style=for-the-badge&logo=hibernate&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-00758F?style=for-the-badge&logo=mysql&logoColor=white)

---

## Tools

![Maven](https://img.shields.io/badge/Maven-C71A36?style=for-the-badge&logo=apache-maven&logoColor=white)
![NPM](https://img.shields.io/badge/NPM-CB3837?style=for-the-badge&logo=npm&logoColor=white)
![Git](https://img.shields.io/badge/Git-E44C30?style=for-the-badge&logo=git&logoColor=white)

---

# 🏛️ Architecture

```mermaid
graph LR
    A[React + Vite Frontend] -- REST API + JWT --> B[Spring Boot Backend]
    B -- JPA / Hibernate --> C[(MySQL Database)]

    Admin --> A
    Customer --> A
```

---

# 📂 Folder Structure

```text
home-kitchen-Shravan/
│
├── backend/
│   └── src/main/java/com/homekitchen/backend/
│       ├── config/
│       │   └── SecurityConfig.java
│       │
│       ├── controller/
│       │   ├── AuthController.java
│       │   ├── HomeController.java
│       │   └── OrderController.java
│       │
│       ├── dto/
│       │   ├── ApiResponse.java
│       │   ├── LoginRequest.java
│       │   └── LoginResponse.java
│       │
│       ├── model/
│       │   ├── Admin.java
│       │   ├── FoodItem.java
│       │   ├── Order.java
│       │   └── OrderItem.java
│       │
│       ├── repository/
│       │   ├── AdminRepository.java
│       │   ├── FoodItemRepository.java
│       │   ├── OrderRepository.java
│       │   └── OrderItemRepository.java
│       │
│       ├── security/
│       │   ├── JWTFilter.java
│       │   └── JWTUtil.java
│       │
│       └── service/
│           ├── FoodService.java
│           └── OrderService.java
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Hero.jsx
│       │   ├── Footer.jsx
│       │   ├── MenuEditor.jsx
│       │   ├── OrdersPanel.jsx
│       │   ├── HistoryPanel.jsx
│       │   ├── PaymentsPanel.jsx
│       │   ├── OrderTracker.jsx
│       │   ├── DashboardCards.jsx
│       │   └── ThemeToggle.jsx
│       │
│       ├── context/
│       │   ├── OrderContext.jsx
│       │   └── ThemeContext.jsx
│       │
│       ├── pages/
│       │   ├── CustomerPage.jsx
│       │   ├── AdminDashboard.jsx
│       │   └── AdminLogin.jsx
│       │
│       ├── services/
│       │   ├── api.js
│       │   └── axiosConfig.js
│       │
│       ├── App.jsx
│       └── main.jsx
│
└── README.md
```

---

# ⚙️ Local Setup

## 📌 Prerequisites

- Java 17+
- Node.js 18+
- MySQL
- Maven

---

# 1️⃣ Clone Repository

```bash
git clone https://github.com/Shravan21105/home-kitchen-Shravan.git
```

---

# 2️⃣ Database Setup

Create database:

```sql
CREATE DATABASE home_kitchen;
```

Update:

```text
backend/src/main/resources/application.properties
```

Example:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/home_kitchen
spring.datasource.username=root
spring.datasource.password=your_password

spring.jpa.hibernate.ddl-auto=update
```

---

# 3️⃣ Backend Setup

```bash
cd backend

# Windows
.\mvnw.cmd spring-boot:run

# Mac/Linux
./mvnw spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

---

# 4️⃣ Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

# 🔑 Default Admin Credentials

| Field | Value |
|------|------|
| Username | `admin` |
| Password | `admin123` |

Admin Login Route:

```text
http://localhost:5173/admin-login
```

---

# 🔌 API Reference

## 🔐 Authentication APIs

| Method | Endpoint | Description |
|------|------|------|
| POST | `/auth/login` | Admin login & JWT token generation |

---

## 🍔 Food APIs

| Method | Endpoint | Description |
|------|------|------|
| GET | `/foods` | Get all food items |
| GET | `/foods/category/{category}` | Filter foods by category |
| POST | `/foods` | Add food item |
| PUT | `/foods/{id}` | Update food item |
| DELETE | `/foods/{id}` | Delete food item |

---

## 📦 Order APIs

| Method | Endpoint | Description |
|------|------|------|
| POST | `/orders` | Place new order |
| GET | `/orders` | Get all orders |
| GET | `/orders/{id}` | Get order by ID |
| PUT | `/orders/{id}` | Update order |
| DELETE | `/orders/{id}` | Delete order |

---

# 📸 Current Workflow

## 👨‍🍳 Customer Side

- Browse menu
- Add items to cart
- Enter details
- Place order
- Track order live

---

## 🔑 Admin Side

- Login securely
- Manage food menu
- Monitor incoming orders
- Update order statuses live

---

# 🛠️ Troubleshooting

## ❌ Port 8080 already in use

```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

---

## ❌ CORS Errors

Make sure controllers contain:

```java
@CrossOrigin(origins = "http://localhost:5173")
```

---

## ❌ Wrong Java Version

Check Java version:

```bash
java -version
```

Requires Java 17+.

---

# 🔮 Future Improvements

- 💳 Payment Gateway Integration
- 📊 Revenue Analytics Dashboard
- 🍴 Multi-Restaurant Support
- 📱 Progressive Web App (PWA)
- 🔔 Push Notifications
- ☁️ Cloud Deployment
- 🖼️ Image Uploads for Food Items
- 👥 Role-Based Admin Access
