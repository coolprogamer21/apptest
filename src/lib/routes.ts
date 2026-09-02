// Route constants for centralized navigation
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  CALENDAR: '/calendar',
  LIVE: '/live',
  ANNOUNCEMENTS: '/announcements',
  ANNOUNCEMENT_DETAILS: '/announcements/:id',
  EVENT_DETAILS: '/event/:id',
  ADMIN: '/admin',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_EVENT_NEW: '/admin/event/new',
  ADMIN_EVENT_EDIT: '/admin/event/edit/:id',
  ADMIN_USER_ROLES: '/admin/users',
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',
} as const;

// Helper function to generate event detail route
export const getEventRoute = (id: string) => `/event/${id}`;

// Helper function to generate event edit route
export const getEventEditRoute = (id: string) => `/admin/event/edit/${id}`;

// Helper function to generate announcement detail route
export const getAnnouncementRoute = (id: string) => `/announcements/${id}`;
