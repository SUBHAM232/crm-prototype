# AI-Integrated CRM - Demo Setup Guide

## Demo Accounts

To test the system, create the following demo accounts through the signup page:

### Admin Account
- Email: `admin@crm.com`
- Password: `admin123`
- Name: `Admin User`
- Role: `Admin`

**Features:**
- Full system access
- User management
- System settings
- All analytics and reports
- Client and lead management
- AI call center
- Call script editor
- Multi-channel communications

### Management Account
- Email: `manager@crm.com`
- Password: `manager123`
- Name: `Manager User`
- Role: `Management`

**Features:**
- Team analytics and performance tracking
- Lead conversion metrics
- Client and lead management
- AI call center access
- Call script editor
- Multi-channel communications
- Real-time dashboards

### Agent Account
- Email: `agent@crm.com`
- Password: `agent123`
- Name: `Agent User`
- Role: `Agent`

**Features:**
- Personal dashboard with assigned leads
- Client management
- AI-powered calling
- Multi-channel communications
- Daily task tracking
- Call history and performance

## System Features

### 1. Client Management
- Add, view, and manage clients
- Track client information (contact details, company, industry)
- Search and filter functionality
- Client status tracking (active, inactive, pending)

### 2. Lead Management
- Create and track leads
- Lead assignment to agents
- Status pipeline (New → Contacted → Qualified → Converted/Lost)
- Lead source tracking
- Agent-specific lead views

### 3. AI Call Center
- Initiate AI-powered outbound calls
- Dynamic call script support
- Real-time sentiment analysis
- Call transcription
- Emotion-aware responses
- Multi-language support
- Call purpose tracking (appointment, feedback, information, follow-up)
- Automated call summaries

### 4. Call Script Editor
- Create and manage dynamic call scripts
- Multi-language support (12+ languages)
- Voice type customization (professional, friendly, casual, formal)
- Emotion-aware script execution
- Template placeholders for personalization
- Text-to-speech integration

### 5. Multi-Channel Communications
- **Voice Calls**: AI-powered calling with sentiment detection
- **Email**: Professional email campaigns
- **SMS**: Direct text messaging
- **WhatsApp**: Instant messaging support
- Unified communication history
- Channel-specific analytics

### 6. Analytics Dashboard
- Real-time performance metrics
- Call statistics and sentiment analysis
- Lead conversion funnel
- Channel distribution analytics
- Team performance tracking
- Custom date range reporting

### 7. Role-Based Access Control
- Three distinct user roles with specific permissions
- Admin: Full system control
- Management: Team oversight and analytics
- Agent: Focused on daily tasks and assigned leads

## How to Use

### Getting Started
1. Sign up using one of the demo accounts above
2. Login with your credentials
3. Explore the dashboard specific to your role

### For Agents
1. View your assigned leads in "My Leads"
2. Add new clients or leads
3. Initiate AI calls to contacts
4. Track your daily performance
5. Use multi-channel hub for communications

### For Management
1. Monitor team performance on the dashboard
2. Review analytics and conversion metrics
3. Create and edit call scripts
4. Track multi-channel engagement
5. Analyze sentiment trends

### For Admins
1. Manage all users in the system
2. Configure system settings
3. Access comprehensive analytics
4. Oversee all operations
5. Manage clients, leads, and communications

## AI Features

### Sentiment Analysis
- Real-time emotion detection during calls
- Sentiment scoring (positive, neutral, negative)
- Confidence levels
- Emotion breakdown (joy, frustration, satisfaction)

### Call Automation
- Automated outbound calling
- Natural language processing
- Dynamic script execution
- Intelligent conversation flow
- Post-call summaries

### Multi-Language Support
Languages supported:
- English (US, UK)
- Spanish (Spain, Mexico)
- French, German, Italian
- Portuguese (Brazil)
- Japanese, Korean
- Chinese (Simplified)
- Hindi

## Technical Architecture

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- Shadcn/ui components
- Recharts for data visualization
- Real-time updates

### Backend
- Supabase for database and authentication
- Hono web server
- Key-value store for data persistence
- RESTful API endpoints

### Security
- Role-based access control
- Supabase authentication
- Secure API endpoints
- Protected routes

## Tips for Testing

1. **Create Sample Data**: Add a few clients and leads to populate the dashboards
2. **Test Call Scripts**: Create different call scripts for various purposes
3. **Initiate AI Calls**: Test the calling feature with different recipients
4. **Explore Analytics**: View performance metrics and sentiment analysis
5. **Try Multi-Channel**: Send messages via different channels
6. **Switch Roles**: Create accounts with different roles to see varying permissions

## Note

This is a prototype system designed for demonstration purposes. The AI calling feature uses simulated data for calls. In a production environment, this would integrate with services like:
- Twilio for voice calling
- OpenAI for natural language processing
- SendGrid for email
- Twilio/Vonage for SMS and WhatsApp
