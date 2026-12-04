## Banana game
- login with just name and password if the user want to save in the leadership board
- high score 
- leadership board
- challenges with other user after login
- tech stack : node, express, prisma, next js, postgresql

## Setup guide

## 1. Clone the Repository

```bash
git clone https://github.com/Rijan-Shrestha29/CIS046-3-_assignment.git
cd CIS046-3-_assignment
```

## 2. Create the PostgreSQL Database
Open psql or pgAdmin and create an empty database:

```bash
CREATE DATABASE banana_game;
```
If you're using a cloud provider (Neon, Supabase), skip this step and copy the connection string they give you.

## 3. Backend Setup
### 3.1 Install dependencies
```bash
cd server
npm install
```

### 3.2 Create the .env file
```bash
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL=""
JWT_SECRET="secret"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:4000"

NODE_ENV=production
```

### 3.3 Run the database migration
```bash
npx prisma migrate dev
```

### 3.4 Generate the Prisma client
```bash
npx prisma generate
```

### 3.5 Start the backend
```bash
npm run dev
```

## 4. Frontend Setup
Open a new terminal (keep the backend running in the first one).

### 4.1 Install dependencies
```bash
cd client
npm install
```

### 4.2 Create the .env.local file
Create .env.local inside client/:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```
This file is gitignored — never commit it.

### 4.3 Start the frontend
```bash
npm run dev
```

## 5. API Testing with Postman
To ensure the backend works correctly and handles errors gracefully, the API is tested using Postman. The repository includes a complete test suite that automates the entire user and challenge lifecycle.

### 5.1. Included Files
The postman collection JSON is localted on the root folder

### 5.2. How to Run the Tests
**1. Import into Postman**
* Open Postman and click the **Import** button in the top left.
* Drag and drop both the `.postman_collection.json` and `.postman_environment.json` files.
* Click **Import**.

**2. Select the Environment**
* In the top-right corner of Postman, click the environment dropdown.
* Select **Banana Game Local**. *(This ensures the tests target `http://localhost:5000`).*

**3. Ensure the Backend is Running**
* Make sure your PostgreSQL database is running.
* Start the backend server in your terminal: 
  ```bash
  cd server
  npm run dev
    ```

