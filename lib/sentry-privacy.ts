/* What Sentry may collect. Errors only: no user details, cookies, headers, request
   bodies (the enquiry form carries names, emails and phone numbers) or query strings. */
export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
};
