# Neeley Fellows Alumni Portal

An interactive networking application for Neeley Fellows with a dynamic map interface showing member locations and profiles.

## Features

- **Magic Link Authentication**: Secure login with email-based magic links
- **Interactive Map**: US-focused map with clustered markers for member locations
- **User Profiles**: View and edit personal information
- **Contact System**: Message administrators directly through the app
- **Birthday Tracking**: View upcoming member birthdays
- **Dark Mode Interface**: Clean, modern design with a dark theme

## Setup Instructions

### Prerequisites

- Node.js (v14 or newer)
- Supabase account (for database and authentication)

### Supabase Setup

1. **Create a Supabase Project**:
   - Go to [Supabase](https://app.supabase.com) and create a new project
   - Name your project (e.g., "Neeley Fellows Alumni Portal")
   - Choose a secure password for the database

2. **Set Up Authentication**:
   - In the Supabase dashboard, go to Authentication → Settings
   - Enable Email provider with "Secure email change" enabled
   - Disable "Confirm email" (per requirements)
   - Set your site URL (the deployed URL of your application)

3. **Create Database Schema**:
   - In the SQL Editor, run the following SQL to create your users table:

   ```sql
   CREATE TABLE public.users (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
     name TEXT NOT NULL,
     email TEXT NOT NULL UNIQUE,
     city TEXT,
     state TEXT,
     birthday DATE,
     role TEXT
   );

   -- Enable Row Level Security
   ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

   -- Create policies
   CREATE POLICY "Allow users to read all profiles" 
     ON public.users FOR SELECT 
     TO authenticated 
     USING (auth.role() = 'authenticated');

   CREATE POLICY "Allow users to update own profile" 
     ON public.users FOR UPDATE 
     TO authenticated 
     USING (auth.uid() = id);

   -- Add sample data
   INSERT INTO public.users (name, email, city, state, birthday, role)
   VALUES
     ('John Doe', 'john@example.com', 'Austin', 'TX', '1990-01-15', 'Member'),
     ('Jane Smith', 'jane@example.com', 'Dallas', 'TX', '1992-05-20', 'Mentor'),
     ('Mike Johnson', 'mike@example.com', 'Chicago', 'IL', '1988-11-05', 'Alumni'),
     ('Sarah Williams', 'sarah@example.com', 'New York', 'NY', '1995-07-30', 'Member'),
     ('Robert Davis', 'robert@example.com', 'San Francisco', 'CA', '1991-03-10', 'Board Member');
   ```

4. **Get API Keys**:
   - In the Settings → API section, copy your Project URL and anon/public key
   - Update the values in `src/services/supabase.ts` with your own keys

### Application Setup

1. **Clone/download the repository**

2. **Install dependencies**:
   ```
   npm install
   ```

3. **Start the development server**:
   ```
   npm run dev
   ```

4. **Build for production**:
   ```
   npm run build
   ```

### Deployment

1. Use the "Deploy" button in the Bolt interface to deploy the application

2. To connect a custom domain from Namecheap:
   - Log in to your Namecheap account
   - Go to Domain List → Manage → Advanced DNS
   - Add the following records:
     - A Record: @ pointing to the IP address of your deployed site
     - CNAME Record: www pointing to your deployed URL
   - In your hosting provider, add the custom domain in the domain settings

## Security Considerations

- Supabase Row-Level Security (RLS) ensures users can only edit their own data
- Authentication is handled securely through Supabase's proven system
- All API calls use proper authentication headers
- No sensitive data is stored in client-side storage