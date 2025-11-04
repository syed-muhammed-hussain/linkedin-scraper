LinkedIn Scraper Application
A React-based web application for searching and scraping LinkedIn profiles using Google Custom Search API.

Features
🔐 User Authentication (Login/Signup)
👥 Admin Panel for User Management
🔍 LinkedIn Profile Search
📊 Results Display with Profile Details
🎨 Modern UI with Tailwind CSS
📱 Responsive Design
Admin Credentials
Username: admin
Password: admin123

⚠️ Important: Change these credentials in production!

Prerequisites
Node.js 18+ and npm
Google Custom Search API Key
Google Custom Search Engine ID
Installation
Clone the repository
bash
git clone https://github.com/YOUR_USERNAME/linkedin-scraper.git
cd linkedin-scraper
Install dependencies
bash
npm install
Run development server
bash
npm run dev
The app will be available at http://localhost:5173

Building for Production
bash
npm run build
This creates an optimized production build in the dist folder.

Deploying to GitHub Pages
Method 1: Using gh-pages package
Update vite.config.js
Change base: '/linkedin-scraper/' to match your repository name
Deploy
bash
npm run deploy
Method 2: Using GitHub Actions (Automatic)
Push your code to GitHub
bash
git add .
git commit -m "Initial commit"
git push origin main
Enable GitHub Pages
Go to your repository Settings → Pages
Source: GitHub Actions
The workflow will automatically deploy on every push to main
Your site will be live at: https://YOUR_USERNAME.github.io/linkedin-scraper/
Project Structure
linkedin-scraper/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow
├── public/                     # Static assets
├── src/
│   ├── App.jsx                 # Main application component
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html                  # HTML template
├── package.json                # Dependencies
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── postcss.config.js           # PostCSS configuration
Usage
For Regular Users
Sign Up
Create an account with email and password
Wait for admin approval
Login
Sign in with your approved account
Search LinkedIn Profiles
Enter search keyword (e.g., "Software Engineer")
Enter city (e.g., "New York")
Set max results, results per page, and total pages
Enter your Google API credentials
Click "Search Profiles"
For Admins
Access Admin Panel
Click "Admin Panel" on login page
Enter admin credentials
Username: admin
Password: admin123
Manage Users
View all registered users
Approve or revoke user access
Monitor user registration dates
API Configuration
You need to set up Google Custom Search API:

Get API Key
Visit Google Cloud Console
Enable "Custom Search API"
Create credentials (API Key)
Create Search Engine
Visit Programmable Search Engine
Create a new search engine
Copy the Search Engine ID
Storage
In Claude.ai: Uses window.storage API for persistent data
On GitHub Pages: Uses localStorage for client-side storage
For Production: Recommended to use a backend (Firebase, Supabase, etc.)
Security Notes
⚠️ Important Security Considerations:

Change Admin Credentials: Update ADMIN_USERNAME and ADMIN_PASSWORD in src/App.jsx
Use Environment Variables: Don't hardcode API keys
Implement Backend: For production, use a proper backend with:
Secure authentication (JWT, OAuth)
Database for user management
API key encryption
HTTPS: Always use HTTPS in production
Rate Limiting: Implement API rate limiting
Technologies Used
React 18 - UI Framework
Vite - Build Tool
Tailwind CSS - Styling
Lucide React - Icons
GitHub Pages - Hosting
Contributing
Fork the repository
Create your feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request
License
This project is licensed under the MIT License.

Support
For issues and questions, please open an issue on GitHub.

Made with ❤️ for LinkedIn Profile Search

