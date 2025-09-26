# Smart Tourist Safety Monitoring & Incident Response System

A comprehensive safety monitoring system for tourists built with Next.js 15, featuring real-time alert management, geo-fencing, and blockchain-based digital ID integration.

## 🏆 Smart India Hackathon Project

This project was developed for the Smart India Hackathon with the topic: **"Smart Tourist Safety Monitoring & Incident Response System using AI, Geo-Fencing, and Blockchain-based Digital ID"**

## 🚀 Features

### Police/Security Dashboard
- **Real-time Alert Monitoring**: Live dashboard showing tourist emergency alerts
- **Tourist Tracking**: Monitor tourist locations and online status
- **Alert Management**: Assign, track, and resolve emergency incidents
- **Statistics Dashboard**: Overview of system metrics and performance
- **Interactive Map View**: Visual representation of tourist locations and alert zones
- **Multi-level Alert System**: Support for various emergency types (Panic Button, Medical, Theft, etc.)

### Tourist Mobile App
- **Emergency Panic Button**: One-touch emergency alert system
- **Quick Alert Types**: Pre-configured emergency categories (Medical, Theft, Harassment, etc.)
- **Profile Management**: Digital ID and personal information management
- **Emergency Contacts**: Manage and quickly access emergency contacts
- **Location Sharing**: Real-time location tracking with user consent
- **Alert History**: Track and review sent alerts and their status

### Backend System
- **RESTful API**: Complete API endpoints for tourists, alerts, and statistics
- **Real-time Communication**: WebSocket integration for live updates
- **Database Management**: Prisma ORM with SQLite for efficient data handling
- **Geo-fencing Support**: Location-based safety zone monitoring
- **Blockchain Digital ID**: Framework for decentralized identity management

## 🛠 Technology Stack

### Core Technologies
- **Frontend**: Next.js 15 with App Router and TypeScript
- **Styling**: Tailwind CSS 4 with shadcn/ui component library
- **Database**: SQLite with Prisma ORM
- **Real-time**: Socket.io for WebSocket communication
- **State Management**: React hooks and client-side state

### UI/UX Components
- **shadcn/ui**: Complete component library with New York style
- **Lucide Icons**: Modern icon library
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Accessibility**: WCAG compliant with proper ARIA support

### Development Tools
- **ESLint**: Code quality and consistency
- **TypeScript**: Type-safe development
- **Hot Reload**: Fast development cycle
- **Modular Architecture**: Scalable and maintainable codebase

## 📁 Project Structure

```
src/
├── app/
│   ├── api/              # API routes
│   │   ├── alerts/       # Alert management endpoints
│   │   ├── tourists/     # Tourist management endpoints
│   │   └── stats/        # Statistics and analytics
│   ├── page.tsx          # Main application with dual views
│   └── tourist/          # Tourist app route
├── components/
│   ├── ui/               # shadcn/ui components
│   └── nav-switch.tsx    # View navigation component
├── hooks/                # Custom React hooks
└── lib/
    ├── db.ts             # Database connection
    ├── socket.ts         # WebSocket configuration
    └── utils.ts          # Utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- SQLite (included)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-tourist-safety
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🎯 Usage Guide

### Switching Between Views
The application provides two main views accessible via the navigation switch:

1. **Police Dashboard**: For security personnel to monitor and respond to alerts
2. **Tourist App**: For tourists to send emergency alerts and manage their profile

### Police Dashboard Features

#### Alert Management
- **View Active Alerts**: Real-time list of emergency alerts
- **Alert Details**: Click any alert to view detailed information
- **Assign Alerts**: Take ownership of pending alerts
- **Resolve Alerts**: Mark alerts as resolved when handled
- **Status Tracking**: Monitor alert progress through different stages

#### Tourist Monitoring
- **Online Status**: See which tourists are currently active
- **Location Tracking**: Monitor tourist locations (when enabled)
- **Tourist Profiles**: Access tourist information and emergency contacts

#### Statistics Overview
- **Total Tourists**: Number of registered tourists
- **Active Alerts**: Current alerts requiring attention
- **Online Tourists**: Tourists currently active in the system
- **Resolved Today**: Incidents resolved in the current day

### Tourist App Features

#### Emergency Actions
- **Panic Button**: Immediate emergency alert with one touch
- **Medical Emergency**: Quick access to medical assistance
- **Theft Report**: Report theft incidents
- **Other Emergency Types**: Various emergency categories

#### Profile Management
- **Personal Information**: Name, email, phone, nationality
- **Passport Details**: Travel document information
- **Emergency Contacts**: Manage emergency contact information

#### Alert History
- **Sent Alerts**: View all alerts you've sent
- **Alert Status**: Track the progress of your alerts
- **Resolution Details**: See how and when alerts were resolved

## 📊 API Endpoints

### Alerts API
- `GET /api/alerts` - Fetch all alerts (with optional status filter)
- `POST /api/alerts` - Create new emergency alert
- `PATCH /api/alerts/[id]` - Update alert status or assignment
- `DELETE /api/alerts/[id]` - Delete alert

### Tourists API
- `GET /api/tourists` - Fetch all tourists (with optional online filter)
- `POST /api/tourists` - Register new tourist
- `GET /api/tourists/[id]` - Fetch specific tourist details
- `PATCH /api/tourists/[id]` - Update tourist information or location
- `DELETE /api/tourists/[id]` - Delete tourist account

### Statistics API
- `GET /api/stats` - Fetch system statistics and analytics

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./dev.db"
```

### Database Schema
The system uses the following main entities:
- **Tourists**: User profiles and information
- **Alerts**: Emergency alerts and incidents
- **SecurityPersonnel**: Law enforcement and security staff
- **Incidents**: Resolved alert cases
- **Locations**: Tourist location history
- **GeoFences**: Safety and restricted zones

## 🎨 Design System

### Color Palette
- **Primary**: Blue tones for trust and security
- **Emergency**: Red for critical alerts
- **Warning**: Orange/Amber for medium priority
- **Success**: Green for resolved status
- **Neutral**: Gray for information and backgrounds

### Components
- **Cards**: Consistent content containers
- **Badges**: Status and severity indicators
- **Buttons**: Clear call-to-action elements
- **Alerts**: User notifications and feedback
- **Tabs**: Organized content sections

## 🌟 Key Features Showcase

### Real-time Communication
- WebSocket integration for instant alert delivery
- Live status updates across all connected clients
- Real-time location tracking and monitoring

### Responsive Design
- Mobile-first approach for tourist app
- Desktop-optimized dashboard for security personnel
- Adaptive layouts for all screen sizes

### Accessibility
- Screen reader compatible
- Keyboard navigation support
- High contrast mode support
- ARIA labels and descriptions

## 🔮 Future Enhancements

### AI Integration
- **Anomaly Detection**: AI-powered unusual behavior detection
- **Predictive Analytics**: Forecast potential safety risks
- **Natural Language Processing**: Multi-language support

### Advanced Features
- **Blockchain Integration**: Full decentralized identity implementation
- **Geo-fencing Automation**: Automatic alert generation for zone breaches
- **IoT Device Integration**: Smart wearables and safety devices
- **Advanced Analytics**: Comprehensive reporting and insights

### Mobile App
- **Native Mobile Apps**: iOS and Android applications
- **Offline Support**: Functionality without internet connection
- **Push Notifications**: Instant alert delivery
- **GPS Integration**: Precise location tracking

## 🤝 Contributing

This project was developed for the Smart India Hackathon. Contributions and suggestions are welcome!

### Development Guidelines
1. Follow TypeScript best practices
2. Use existing shadcn/ui components
3. Maintain responsive design principles
4. Ensure accessibility compliance
5. Write clean, documented code

## 📄 License

This project is part of the Smart India Hackathon submission.

## 🙏 Acknowledgments

- **Smart India Hackathon** for the opportunity to develop this solution
- **Next.js Team** for the excellent framework
- **shadcn/ui** for the beautiful component library
- **Tailwind CSS** for the utility-first CSS framework

---

**Built with ❤️ for tourist safety and security**