# Books & Friends — Web App Setup

## Overview
This project uses Supabase for authentication and data storage. The web page supports:
- Email/password sign up and sign in
- Creating reading sessions with chapters
- Viewing available sessions
- Joining a session
- Posting comments in a session discussion
- Reacting to comments

## Files
- `index.html` — landing page and app UI
- `styles.css` — page styling
- `app.js` — Supabase integration and app logic
- `supabase-schema.sql` — SQL schema for Supabase tables

## Supabase Setup
1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Run the SQL in `supabase-schema.sql`.
4. In Supabase project settings, copy the:
   - `SUPABASE_URL`
   - `anon` public key
5. Update `app.js` with your Supabase URL and anon key.

## Tables Required
The app expects these tables:
- `sessions`
- `chapters`
- `session_members`
- `comments`
- `reactions`

## How to Use
1. Open `index.html` in a browser.
2. Sign up or sign in.
3. Create a new session with chapter titles.
4. Select a session and join it.
5. Add comments and react to existing comments.
