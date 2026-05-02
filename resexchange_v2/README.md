# ResExchange v2 Setup Instructions

Follow these steps to get the full-stack ResExchange application running on your local machine.

## 1. Prerequisites
- **Python 3.8+** installed.
- **VS Code** (recommended).

## 2. Backend Setup
1. Open a terminal in the `backend` directory.
2. Create a virtual environment:
   ```powershell
   python -m venv venv
   ```
3. Activate the virtual environment:
   ```powershell
   .\venv\Scripts\activate
   ```
4. Install dependencies:
   ```powershell
   pip install -r ..\requirements.txt
   ```
5. Run the server:
   ```powershell
   python app.py
   ```
   The backend will be live at `http://localhost:5000`.

## 3. Frontend Setup
1. Open a new terminal in the `frontend` directory.
2. Use a simple HTTP server (like VS Code Live Server or Python):
   ```powershell
   python -m http.server 3000
   ```
3. Open your browser to `http://localhost:3000`.

## 4. Default Credentials
- **Admin**: `admin@resexchange.com` / `admin123`
- **User/Provider**: Create a new account via the Signup page.

## 5. Troubleshooting
- **CORS Errors**: Ensure the backend is running and matches the frontend URL.
- **Database**: The `database.db` file is automatically created in the `backend` folder on the first run.
