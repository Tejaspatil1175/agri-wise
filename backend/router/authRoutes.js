import express from 'express';
import { registerUser, loginUser, getUserProfile } from "../controller/authController.js";
import { isAuthenticatedUser } from "../middlewares/auth.js";

/**
 * Authentication Routes Configuration
 * 
 * Common Issues & Solutions:
 * 1. Invalid Protocol Error in Postman:
 *    - Use POST method (not GET or "POST post")
 *    - Method should be selected from the dropdown
 *    - URL should be: http://localhost:5008/api/auth/login
 * 
 * 2. Login Request Format:
 *    Headers:
 *    {
 *      "Content-Type": "application/json"
 *    }
 * 
 *    Body (raw JSON):
 *    {
 *      "email": "user@example.com",
 *      "password": "password123"
 *    }
 * 
 * 3. Testing in Postman:
 *    a) Create new request
 *    b) Select POST method
 *    c) Enter URL: http://localhost:5008/api/auth/login
 *    d) Go to Headers tab: Add Content-Type: application/json
 *    e) Go to Body tab:
 *       - Select 'raw'
 *       - Select 'JSON'
 *       - Enter credentials in JSON format
 * 
 * 4. Common Response Codes:
 *    - 200: Success
 *    - 400: Bad Request (invalid data)
 *    - 401: Unauthorized (wrong credentials)
 *    - 500: Server Error
 */

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    {
 *            firstName: string,
 *            lastName: string,
 *            email: string,
 *            password: string,
 *            profession: "farmer" | "researcher",
 *            contact: string (10 digits),
 *            dob: string (YYYY-MM-DD)
 *          }
 */
router.post('/register', registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return token
 * @access  Public
 * @body    {
 *            email: string,
 *            password: string
 *          }
 * @example
 * // Postman Request
 * POST http://localhost:5008/api/auth/login
 * Headers: 
 *   Content-Type: application/json
 * Body:
 *   {
 *     "email": "user@example.com",
 *     "password": "password123"
 *   }
 * 
 * // cURL Request
 * curl -X POST http://localhost:5008/api/auth/login \
 *   -H "Content-Type: application/json" \
 *   -d '{"email":"user@example.com","password":"password123"}'
 */
router.post('/login', loginUser);

/**
 * @route   GET /api/auth/profile
 * @desc    Get user profile
 * @access  Private (requires authentication)
 * @header  Authorization: Bearer <token>
 */
router.get('/profile', isAuthenticatedUser, getUserProfile);

export default router;

/**
 * Troubleshooting Guide:
 * 
 * 1. Invalid Protocol Error:
 *    Problem: "Error: Invalid protocol: post http:"
 *    Solution: 
 *    - In Postman, use the method dropdown to select POST
 *    - Don't type "POST" in the URL field
 * 
 * 2. No Response:
 *    - Check if server is running
 *    - Verify correct port (5008)
 *    - Check URL format
 * 
 * 3. 400 Bad Request:
 *    - Verify Content-Type header
 *    - Check JSON body format
 *    - Ensure all required fields are present
 * 
 * 4. 401 Unauthorized:
 *    - Check email/password
 *    - Verify user exists
 *    - Ensure password matches
 * 
 * 5. Testing Steps:
 *    a) Start server: npm run dev
 *    b) Open Postman
 *    c) Create POST request
 *    d) Set URL: http://localhost:5008/api/auth/login
 *    e) Add headers and body
 *    f) Send request
 */ 