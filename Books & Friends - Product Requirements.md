# Books & Friends — Product Requirements Document

## 1. Project Summary

**Name:** Books & Friends

**Description:**
Books & Friends is a community reading platform where anyone can register, create and join book reading sessions, track progress chapter-by-chapter, discuss in a shared session thread, react to comments, and upload avatars and book cover images.

**Services:** Supabase backend for authentication, database, real-time updates, and storage.

**Product:** Web App and Mobile App.

---

## 2. Objectives

- Enable easy onboarding for readers and book clubs.
- Allow members to create structured reading sessions with books and chapter lists.
- Support chapter-level progress tracking.
- Provide a shared discussion thread per session.
- Enable comment reactions.
- Deliver both web and mobile experiences.
- Support avatars and book cover uploads.
- Support push notifications for session activity.

---

## 3. User Roles

### 3.1 Visitor

- Can browse public sessions and book sessions (if browsing feature is enabled).
- Can register or log in.

### 3.2 Member

- Can create reading sessions.
- Can join existing sessions.
- Can submit chapter-based progress updates.
- Can participate in the session discussion.
- Can react to comments.

### 3.3 Session Owner

- The creator of a reading session.
- Can manage session details, chapters, members, and session settings.

---

## 4. Scope

### 4.1 In Scope

- Supabase authentication with email/password.
- Member profiles with name, avatar, and basic settings.
- Reading session creation including book title, author, chapter list, cover image, and description.
- Chapter-by-chapter progress updates.
- Single discussion thread per session with comment and reply support.
- Comment reactions (emoji/like style).
- Push notifications for discussion activity and session updates.
- Web app interface.
- Mobile app experience using React Native / Expo.
- Storage support for avatars and book cover images.

### 4.2 Out of Scope (Initial MVP)

- Deep nested threaded discussion (beyond one level of reply).
- Multiple session owners or advanced role management.
- Private/invite-only sessions unless explicitly requested later.
- Social authentication in MVP.
- Offline-first mobile support.

---

## 5. Functional Requirements

### 5.1 Authentication & Profile

- Users can register with email and password.
- Users can log in and log out.
- Users can edit their display name and upload an avatar.
- Users can reset their password via email.

### 5.2 Session Creation

- A member can create a session by submitting:
  - Book title
  - Author
  - List of chapters
  - Session title/name
  - Optional description
  - Optional cover image upload
  - Optional privacy setting (public/private)
- The creator becomes the session owner.

### 5.3 Session Discovery & Joining

- Members can browse active sessions.
- Members can view session details and chapter list.
- Members can join a session.
- Session members are listed for transparency.

### 5.4 Progress Tracking

- Members can mark chapters as read or in progress.
- Progress is tracked per chapter.
- Members can optionally add notes for progress updates.
- Session members can see each other’s chapter completion status.

### 5.5 Discussion Thread

- Each session has a single discussion thread.
- Members can post comments in the session thread.
- Members can reply to comments.
- Authors can edit or delete their own comments.
- Comments display author, timestamp, and reaction counts.

### 5.6 Reactions

- Members can react to comments with predefined reaction types.
- Reaction counts are visible on each comment.
- Members can toggle their reactions.

### 5.7 Notifications

- Mobile users receive push notifications for:
  - New comments in sessions they have joined.
  - Replies to their comments.
  - Reactions to their comments.
  - Session updates from owners.
- Web users may also receive in-app alerts for the same events.

---

## 6. Nonfunctional Requirements

- Real-time updates for discussion, reactions, and progress.
- Responsive web UI for desktop and tablet.
- Mobile app optimized for modern phones.
- Secure authentication and session membership enforcement.
- Fast load times and efficient database usage.
- Consistent UI/UX across web and mobile.

---

## 7. Architecture & Technology

### 7.1 Backend

- Supabase for:
  - Authentication
  - Postgres database
  - Realtime subscriptions
  - Storage for avatars and cover images

### 7.2 Web App

- Recommended: React with Next.js or a modern React stack.
- Optional hosting: Vercel or Netlify.

### 7.3 Mobile App

- Preferred: React Native / Expo.
- Flutter is an alternate option for future expansion or parallel mobile development.
- Push notifications implemented via Expo or platform-specific notification services.

### 7.4 Integrations

- Supabase client SDK for data and realtime operations.
- Supabase storage for media uploads.
- Push notification service for mobile delivery.

---

## 8. Data Model

### Users

- id
- name
- email
- avatar_url
- created_at

### Books

- id
- title
- author
- cover_image_url

### Sessions

- id
- book_id
- owner_id
- title
- description
- privacy (public/private)
- created_at

### Chapters

- id
- session_id
- chapter_number
- title

### Session Members

- id
- session_id
- user_id
- joined_at
- role (member/owner)

### Progress Updates

- id
- session_member_id
- chapter_id
- status (not started / in progress / completed)
- notes
- updated_at

### Comments

- id
- session_id
- user_id
- parent_comment_id
- content
- created_at
- updated_at

### Reactions

- id
- comment_id
- user_id
- type
- created_at

---

## 9. User Stories & Acceptance Criteria

### 9.1 User Story: Register & Profile

**As a** new reader,
**I want** to create an account and set up a profile,
**so that** I can join sessions and participate in discussions.

Acceptance criteria:

- Users can sign up with email and password.
- Users can log in and log out.
- Users can edit their display name.
- Users can upload an avatar image.

### 9.2 User Story: Create a Reading Session

**As a** member,
**I want** to create a reading session with book details and chapters,
**so that** I can organize a group reading experience.

Acceptance criteria:

- Session creation requires book title, author, and chapters.
- Session creator becomes owner.
- Optional cover image upload is supported.
- Session is saved and visible in session listings.

### 9.3 User Story: Join a Session

**As a** member,
**I want** to join a reading session,
**so that** I can participate in reading and discussion.

Acceptance criteria:

- Members can view session details.
- Members can join a session with a click.
- Joined members are recorded and visible.

### 9.4 User Story: Track Chapter Progress

**As a** session participant,
**I want** to update my progress by chapter,
**so that** others can see how far I’ve read.

Acceptance criteria:

- Progress updates are stored per chapter.
- Users can mark chapters as completed or in progress.
- Session progress displays each member’s chapter status.

### 9.5 User Story: Discuss Within a Session

**As a** session member,
**I want** to post and reply in a session thread,
**so that** I can discuss the book with others.

Acceptance criteria:

- Session has one discussion thread.
- Members can post comments.
- Members can reply to comments.
- Comments show author, timestamp, and replies.

### 9.6 User Story: React to Comments

**As a** reader,
**I want** to react to others’ comments,
**so that** I can show appreciation or agreement.

Acceptance criteria:

- Members can add or remove reactions on comments.
- Reaction counts are visible.
- Reactions are stored by user and comment.

### 9.7 User Story: Receive Notifications

**As a** mobile user,
**I want** to get push notifications for new activity,
**so that** I stay updated on session discussions.

Acceptance criteria:

- Users receive push notifications for new comments, replies, and reactions.
- Notifications respect sessions the user has joined.

---

## 10. MVP Plan

### Phase 1: Core functionality

- Supabase auth + user profiles
- Session creation with chapters and cover images
- Join session flow
- Chapter progress updates
- Single discussion thread
- Comment reactions
- Web app UI

### Phase 2: Mobile + realtime

- React Native / Expo mobile app
- Push notifications for session activity
- Realtime updates for discussion and progress
- Improved session member view

### Phase 3: Enhancements

- Private/invite-only sessions
- Advanced session management tools for owners
- Nested comment threading
- Social auth options
- Analytics/dashboard for session reading progress

---

## 11. Success Metrics

- User registration and retention rate
- Number of sessions created per week
- Average session member count
- Completion rate for chapter progress
- Volume of comments and reactions per session
- Mobile app notification engagement

---

## 12. Open Questions

1. Should private/invite-only sessions be included in the first release?
2. Do you want nested comment threading beyond one reply level?
3. Should session owners be able to remove members or close sessions?
4. Will the mobile launch start with only React Native/Expo or also include Flutter later as a separate implementation?
5. Should the MVP include both user avatars and book cover uploads, or can either be deferred if needed?
