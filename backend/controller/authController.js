import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/**
 * Common Issues and Solutions:
 * 
 * 1. JWT_SECRET undefined:
 *    - Check if JWT_SECRET is set in config/config.env
 *    - Ensure config file is being loaded correctly
 * 
 * 2. MongoDB Connection Issues:
 *    - Verify MONGO_URI in config/config.env
 *    - Check if MongoDB is running
 *    - Ensure network connectivity
 * 
 * 3. Password Hashing:
 *    - Password hashing is handled by User model pre-save middleware
 *    - If passwords aren't being hashed, check User.js model
 * 
 * 4. Cookie Issues:
 *    - Ensure COOKIE_EXPIRE is set in config/config.env
 *    - For local testing, make sure secure: false in development
 *    - Check if client is configured to handle cookies
 * 
 * 5. CORS Issues:
 *    - Verify FRONTEND_URL in config/config.env
 *    - Check CORS configuration in app.js
 *    - Ensure credentials: true in frontend fetch calls
 */

/**
 * Registration Debugging Guide
 * 
 * Current Error: 400 Bad Request - Duplicate Email
 * - The email "john.doe@example.com" is already registered
 * 
 * Solutions:
 * 1. Use a different email address
 * 2. Try logging in if this is your account
 * 3. Use password recovery if you forgot your password
 * 
 * Test with these sample requests:
 * 
 * New User Registration:
 * {
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "dob": "1990-01-01",
 *   "profession": "farmer",
 *   "contact": "1234567890",
 *   "email": "john.doe.new@example.com",  // Use a new email
 *   "password": "password123"
 * }
 * 
 * Or try these test emails:
 * - test.user1@example.com
 * - test.user2@example.com
 * - test.user3@example.com
 * 
 * Common Error Codes:
 * - 11000: Duplicate email
 * - 400: Validation failed
 * - 500: Server error
 * 
 * Debug Steps for 400 Error:
 * 1. Check if email exists: GET /api/auth/check-email?email=user@example.com
 * 2. Try a different email address
 * 3. Verify email format is correct
 * 4. Check server logs for detailed error
 */

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 * @body    {
 *            firstName: string,
 *            middleName?: string,
 *            lastName: string,
 *            dob: Date,
 *            profession: "farmer" | "researcher",
 *            role?: "farmer" | "researcher",
 *            contact: string,
 *            email: string,
 *            password: string
 *          }
 */
export const registerUser = async (req, res, next) => {
  try {
    // Debug: Log registration attempt
    console.log('Registration attempt:', {
      email: req.body.email,
      timestamp: new Date().toISOString()
    });

    const { 
      firstName,
      lastName,
      dob,
      profession,
      contact,
      email,
      password 
    } = req.body;

    // Debug: Validate required fields
    const missingFields = [];
    if (!firstName) missingFields.push('firstName');
    if (!lastName) missingFields.push('lastName');
    if (!dob) missingFields.push('dob');
    if (!profession) missingFields.push('profession');
    if (!contact) missingFields.push('contact');
    if (!email) missingFields.push('email');
    if (!password) missingFields.push('password');

    if (missingFields.length > 0) {
      console.log('Missing fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields
      });
    }

    // Check for existing user first
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(200).json({  // Changed from 400 to 200
        success: false,
        message: "Account already exists with this email. Please login instead.",
        isExisting: true
      });
    }

    // Debug: Validate data formats
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    if (!/^\d{10}$/.test(contact)) {
      return res.status(400).json({
        success: false,
        message: "Contact must be a 10-digit number"
      });
    }

    if (!['farmer', 'researcher'].includes(profession)) {
      return res.status(400).json({
        success: false,
        message: "Profession must be either 'farmer' or 'researcher'"
      });
    }

    // Create new user
    const user = await User.create({
      firstName,
      lastName,
      dob,
      profession,
      contact,
      email,
      password
    });

    // Debug: Log successful creation
    console.log('User created successfully:', {
      id: user._id,
      email: user.email
    });

    // Generate token
    const token = user.getJWTToken();

    // Remove password from response
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: userWithoutPassword
    });

  } catch (error) {
    // Debug: Log detailed error
    console.error('Registration error:', {
      name: error.name,
      message: error.message,
      code: error.code,
      errors: error.errors,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    next(error);
  }
};

/**
 * Login Troubleshooting:
 * 1. 401 Unauthorized:
 *    - Check if email exists
 *    - Verify password is correct
 *    - Ensure JWT_SECRET is properly set
 * 
 * 2. Cookie not being set:
 *    - Check COOKIE_EXPIRE value
 *    - Verify secure flag matches environment
 *    - Ensure sameSite setting is appropriate
 */

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 * @body    {
 *            email: string,
 *            password: string
 *          }
 */
export const loginUser = async (req, res) => {
  try {
    console.log('Login attempt:', {
      email: req.body.email,
      password: req.body.password,  // Log actual password for debugging
      timestamp: new Date().toISOString()
    });

    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password"
      });
    }

    // Find user without password select
    const user = await User.findOne({ email });
    
    console.log('User lookup result:', {
      found: !!user,
      email,
      userPassword: user?.password,  // Log stored password for debugging
      timestamp: new Date().toISOString()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Direct password comparison
    const isMatch = password === user.password;
    
    console.log('Password verification:', {
      email,
      enteredPassword: password,
      storedPassword: user.password,
      isMatch,
      timestamp: new Date().toISOString()
    });

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Generate token
    const token = user.getJWTToken();

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profession: user.profession
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: "Error in login",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Profile Troubleshooting:
 * 1. 401 Unauthorized:
 *    - Check if token is present in cookies
 *    - Verify token is valid and not expired
 *    - Ensure authMiddleware is working
 * 
 * 2. 404 Not Found:
 *    - Verify user exists in database
 *    - Check if user ID in token is valid
 */

/**
 * @desc    Get user profile
 * @route   GET /api/auth/profile
 * @access  Private (requires authentication)
 */
export const getUserProfile = async (req, res) => {
  try {
    // Find user by ID (from auth middleware) and exclude password
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

/**
 * Testing Guide:
 * 
 * 1. Registration Test:
 * curl -X POST http://localhost:5008/api/auth/register \
 * -H "Content-Type: application/json" \
 * -d '{
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "dob": "1990-01-01",
 *   "profession": "farmer",
 *   "contact": "1234567890",
 *   "email": "john@example.com",
 *   "password": "password123"
 * }'
 * 
 * 2. Login Test:
 * curl -X POST http://localhost:5008/api/auth/login \
 * -H "Content-Type: application/json" \
 * -d '{
 *   "email": "john@example.com",
 *   "password": "password123"
 * }'
 */
