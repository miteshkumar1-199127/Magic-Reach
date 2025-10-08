# MagicReach

A comprehensive AI-powered social media management platform designed for businesses to streamline their social media presence across multiple platforms.

## Features

- **Content Ideas Management**: Organize and track your content ideas with priorities and categories
- **Post Composition**: Create and edit posts for multiple social media platforms
- **Scheduling**: Schedule posts for optimal engagement times
- **Analytics**: Track performance metrics and engagement across platforms
- **Authentication**: Secure email/password authentication system

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **UI Components**: Radix UI primitives

## Project Structure

```
magicreach/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/auth/          # NextAuth.js API routes
│   │   ├── dashboard/         # Dashboard pages
│   │   │   ├── ideas/         # Content ideas management
│   │   │   ├── compose/       # Post composition
│   │   │   ├── schedule/      # Post scheduling
│   │   │   └── analytics/     # Performance analytics
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # Reusable UI components
│   │   └── ui/               # shadcn/ui components
│   └── lib/                  # Utility functions
├── prisma/
│   └── schema.prisma         # Database schema
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## Database Schema

The application uses SQLite with Prisma and includes the following models:

- **User**: User accounts with authentication
- **Business**: Business profiles belonging to users with category and language settings
- **Post**: Social media posts with title, caption, media URL, platform targeting (Instagram/Facebook/WhatsApp), status tracking, and built-in analytics
- **Schedule**: Scheduling system for posts across different platforms
- **AnalyticsSnapshot**: Daily analytics snapshots for tracking performance metrics
- **Account/Session**: NextAuth.js session management
- **VerificationToken**: Email verification tokens

### Key Features of the Database Design:

**Multi-Business Support**: Users can manage multiple businesses, each with their own category and language preferences.

**Comprehensive Post Management**: Each post includes:
- Title and caption content
- Media URL for images/videos
- Platform targeting (stored as JSON array)
- Status tracking (draft/scheduled/published)
- Built-in analytics (impressions, likes, comments, clicks)

**Advanced Scheduling**: Separate scheduling records for each platform, allowing different timing and status tracking per platform.

**Analytics Tracking**: Daily snapshots of performance metrics per business and platform, including engagement rates and follower counts.

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd magicreach
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update the `.env.local` file with your configuration:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

4. **Initialize the database**
   ```bash
   npm run db:push
   npm run db:generate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema changes
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio

## Development Status

This project is currently in initial setup phase. The following features are implemented:

✅ **Completed:**
- Project structure and configuration
- Database schema design
- Authentication setup (NextAuth.js)
- Basic UI components (shadcn/ui)
- Dashboard layout and navigation
- Route structure for all main features

🚧 **In Progress:**
- Dashboard page implementations
- Authentication flow
- Database integration

📋 **Planned:**
- Content ideas CRUD operations
- Post composition interface
- Scheduling functionality
- Analytics dashboard
- Social media platform integrations

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.
