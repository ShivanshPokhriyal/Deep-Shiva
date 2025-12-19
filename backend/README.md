# VedaTech Backend Server

Backend server for handling Groq API calls for Yoga and Wellness recommendations.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
```

**Get your Groq API key from:** https://console.groq.com/

### 3. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

### 4. Test the Server

Visit `http://localhost:5000/api/health` in your browser to verify the server is running.

## API Endpoints

### POST `/api/yoga-recommendation`

Get personalized yoga and wellness recommendations.

**Request Body:**
```json
{
  "problem": "back pain"
}
```

**Response:**
```json
{
  "recommendation": "YOGA POSES:\n- Tadasana (Mountain Pose)..."
}
```


