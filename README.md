# Qwiko - Modern Auction Platform

![Qwiko Logo](/logo.png)

Qwiko is a modern, full-stack auction platform built with Next.js 16, React 19, and MongoDB. It provides a seamless experience for buyers and sellers to participate in online auctions across various categories including watches, art, automobiles, and more.

## ✨ Features

### For Users
- **User Authentication**: Secure login/registration with email verification
- **Profile Management**: Complete user profiles with avatars and contact information
- **Auction Participation**: Bid on live auctions with real-time updates
- **Sell Items**: Create and manage your own auction listings
- **Watchlist**: Track auctions you're interested in
- **Transaction History**: View your bidding and selling history
- **Notifications**: Get alerts for bid updates, auction endings, and more

### For Administrators
- **Admin Dashboard**: Comprehensive overview of platform activity
- **User Management**: Monitor and manage user accounts
- **Financial Analytics**: Revenue tracking and sales statistics
- **Content Moderation**: oversee auction listings and user activity
- **Geographic Insights**: User distribution maps and analytics

### Technical Highlights
- **Real-time Updates**: Live bidding with instant price updates
- **Responsive Design**: Optimized for desktop and mobile devices
- **Dark/Light Mode**: User-preference based theming system
- **SEO Optimized**: Proper metadata and URL structure
- **Performance Focused**: Efficient data loading and caching strategies
- **Secure Authentication**: JWT-based session management with bcrypt password hashing

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Shadcn/ui with Radix UI primitives
- **Icons**: Lucide React & React Icons
- **Charts**: Recharts for data visualization
- **Maps**: MapLibre GL for geographic displays
- **Animations**: GSAP & Framer Motion
- **Carousels**: Embla Carousel React

### Backend
- **Runtime**: Node.js with Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js with Credentials provider
- **File Uploads**: Cloudinary integration
- **Email Service**: Nodemailer for verification and notifications
- **Validation**: Zod for schema validation (where applicable)

### DevOps & Tooling
- **Version Control**: Git
- **Package Manager**: npm/yarn/pnpm/bun
- **Linting**: ESLint with Next.js plugin
- **Formatting**: Prettier
- **Type Checking**: TypeScript 5
- **Deployment**: Vercel optimized

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB instance (local or cloud)
- Cloudinary account (for image uploads)
- Email service provider (for verification emails)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/qwiko.git
   cd qwiko
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

3. **Configure environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # NextAuth
   NEXTAUTH_SECRET=your_nextauth_secret_here
   NEXTAUTH_URL=http://localhost:3000

   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/qwiko

   # Cloudinary
   CLOUDINARY_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret

   # Email (Nodemailer)
   EMAIL_HOST=smtp.your-email-provider.com
   EMAIL_PORT=587
   EMAIL_USER=your-email-username
   EMAIL_PASS=your-email-password
   EMAIL_FROM=no-reply@qwiko.com

   # Other
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   # or
   bun dev
   ```

5. **Open in browser**
   Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
qwiko/
├── app/                    # Next.js 13+ App Router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboards)/      # User dashboard routes
│   ├── (public)/          # Public facing routes
│   ├── api/               # API route handlers
│   ├── layout.tsx         # Root layout
│   ├── not-found.tsx      # 404 page
│   └── page.tsx           # Home page (redirects to public)
├── components/            # Reusable UI components
│   ├── ui/                # Shadcn/ui primitives
│   ├── cards/             # Display cards
│   ├── modals/            # Modal dialogs
│   ├── pages/             # Page-specific components
│   ├── layout/            # Layout components (Navbar, Footer, etc.)
│   └── provider/          # React providers
├── models/                # MongoDB schemas
├── lib/                   # Utility functions
│   ├── db/                # Database connection
│   ├── auth/              # Authentication helpers
│   └── hooks/             # Custom React hooks
├── public/                # Static assets
├── styles/                # Global styles
└── docs/                  # Documentation
```

## 🔐 Authentication System

Qwiko uses NextAuth.js with a custom credentials provider for secure authentication:

- **Password Security**: bcryptjs with salt rounds of 12
- **Session Management**: JWT-based sessions
- **Email Verification**: Required for full platform access
- **Role-Based Access**: Regular users, validated admins, and super admins
- **Security Features**: Rate limiting on authentication attempts

## 💰 Auction Mechanics

### Listing Items
- Sellers can create auctions with:
  - Title, description, and category
  - Starting price and minimum bid increments
  - Multiple image uploads via Cloudinary
  - Condition grading (New, Like New, Excellent, etc.)
  - Delivery options (shipping, pickup, or both)
  - Expiration date/time

### Bidding Process
- Users place bids in real-time
- Automatic bid history tracking
- Bid validation against minimum increments
- Outbid notifications via email/platform
- Extended bidding for last-minute activity

### Auction Closure
- Automatic winner determination
- Payment processing integration points
- Shipping coordination tools
- Feedback and rating system

## 📱 Responsive Design

The platform features a fully responsive design:
- **Mobile First**: Optimized for smartphones and tablets
- **Tablet Support**: Enhanced layouts for medium screens
- **Desktop Experience**: Full-featured interface for large screens
- **Touch Friendly**: All interactive elements optimized for touch
- **Performance**: Lazy loading and code splitting for fast load times

## 🎨 Design System

Qwiko implements a cohesive design system:
- **Color Scheme**: Professional palette with amber accents
- **Typography**: Geist font family for modern readability
- **Spacing**: Consistent 4px grid system
- **Components**: Reusable, accessible UI components
- **Themes**: Light/Dark mode with system preference detection
- **Accessibility**: WCAG 2.1 compliant components

## 🔒 Security Measures

### Data Protection
- **Password Hashing**: bcryptjs with adequate salt rounds
- **Data Validation**: Server-side validation for all inputs
- **SQL/NoSQL Injection**: Protected through Mongoose and parameterized queries
- **XSS Prevention**: Automatic escaping in React templates
- **CSRF Protection**: Next.js built-in protections

### Platform Security
- **Rate Limiting**: On authentication and sensitive endpoints
- **Input Sanitization**: Comprehensive validation and sanitization
- **File Upload Security**: Cloudinary with type/size restrictions
- **Environment Secrets**: Never committed to repository
- **Audit Logging**: Key actions logged for security monitoring

## 📊 Admin Capabilities

### Dashboard Overview
- Real-time platform statistics
- User growth metrics
- Auction activity monitoring
- Financial performance indicators
- Geographic user distribution

### User Management
- View and search user profiles
- Account status management (active/suspended/verified)
- Admin privilege assignment
- Activity history tracking

### Content Moderation
- Auction listing approval queue
- Reported content review
- Automated fraud detection flags
- Bulk actions for efficiency

### Financial Tools
- Revenue tracking and reporting
- Transaction history export
- Fee calculation and management
- Payment reconciliation tools

## 🔄 API Endpoints

### Public Endpoints
- `GET /api/items` - Browse auction listings with filtering
- `GET /api/items/[id]` - Get specific auction details
- `GET /api/auction-history` - Get completed auctions
- `POST /api/auth/*` - Authentication routes (login, register, etc.)

### Protected Endpoints
- `POST /api/items` - Create new auction listing
- `POST /api/items/[id]/bid` - Place a bid on an auction
- `POST /api/items/[id]/finalize` - End auction early (seller only)
- `POST /api/messages` - Send messages to other users
- `POST /api/notifications` - Manage user notifications
- `POST /api/upload` - Upload images to Cloudinary
- `GET /api/admin/*` - Administrative routes (protected)

### Webhook Endpoints
- `POST /api/webhooks/cloudinary` - Handle Cloudinary events
- `POST /api/cron/*` - Scheduled maintenance tasks

## 🧪 Testing

While the current implementation focuses on core functionality, the architecture supports:

- **Unit Testing**: Jest with React Testing Library
- **Integration Testing**: API route testing
- **End-to-End Testing**: Cypress for user flows
- **Performance Testing**: Lighthouse CI integration

## 📦 Deployment

### Vercel (Recommended)
1. Push code to GitHub repository
2. Import project in Vercel dashboard
3. Configure environment variables
4. Vercel handles build and deployment automatically

### Docker
```bash
# Build image
docker build -t qwiko .

# Run container
docker run -p 3000:3000 --env-file .env.local qwiko
```

### Traditional Node.js Hosting
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Ensure MongoDB and email services are accessible

## 🤝 Contributing

We welcome contributions to improve Qwiko! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please ensure your code follows:
- Existing TypeScript conventions
- ESLint and Prettier configurations
- Component architecture patterns
- Comprehensive testing practices

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, questions, or feature requests:
- **Documentation**: Refer to this README and inline code comments
- **Issues**: Use the GitHub Issues tracker
- **Community**: Join our developer community discussions

---

**Qwiko** - Built with ❤️ for the modern auction experience

*Version 1.0.0 - Ready for production*