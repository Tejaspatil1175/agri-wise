const errorMiddleware = (err, req, res, next) => {
    // Log detailed error information for debugging
    console.error('Error details:', {
        name: err.name,
        message: err.message,
        code: err.code,
        keyValue: err.keyValue,
        errors: err.errors,
        // Only show stack trace in development
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });

    // Log request information for context
    console.log('Request details:', {
        method: req.method,
        path: req.path,
        body: req.body,
        headers: req.headers
    });
    
    // Handle Mongoose validation errors (missing or invalid fields)
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(error => ({
            field: error.path,
            message: error.message,
            kind: error.kind, // Type of validation that failed
            value: error.value // Value that failed validation
        }));
        
        console.log('Validation errors:', messages);
        
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: messages
        });
    }

    // Handle duplicate key errors (usually email)
    if (err.code === 11000) {
        return res.status(200).json({  // Changed from 400 to 200
            success: false,
            message: "Account already exists with this email. Please login instead.",
            isExisting: true  // Flag to indicate existing account
        });
    }

    // Handle invalid MongoDB ObjectId errors
    if (err.name === 'CastError') {
        console.log('Cast error:', {
            field: err.path,
            value: err.value,
            kind: err.kind
        });
        
        return res.status(400).json({
            success: false,
            message: `Invalid ${err.path}`,
            field: err.path
        });
    }

    // Handle JWT authentication errors
    if (err.name === 'JsonWebTokenError') {
        console.log('JWT error:', err.message);
        
        return res.status(401).json({
            success: false,
            message: 'Invalid token. Please log in again.'
        });
    }

    // Handle JWT expiration
    if (err.name === 'TokenExpiredError') {
        console.log('Token expired:', err.expiredAt);
        
        return res.status(401).json({
            success: false,
            message: 'Your session has expired. Please log in again.'
        });
    }

    // Handle any other errors
    console.error('Unhandled error:', {
        statusCode: err.statusCode,
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });

    // Default error response
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { 
            stack: err.stack,
            details: err
        })
    });
};

export default errorMiddleware;

/**
 * Common 400 Error Causes and Solutions:
 * 
 * 1. Validation Errors:
 *    - Missing required fields
 *    - Invalid email format
 *    - Password too short
 *    - Invalid phone number format
 * 
 * 2. Duplicate Key Errors:
 *    - Email already registered
 *    - Username already taken
 * 
 * 3. Invalid ObjectId:
 *    - Malformed MongoDB ID
 *    - Non-existent record ID
 * 
 * 4. JWT Issues:
 *    - Invalid token format
 *    - Expired token
 *    - Token tampering
 * 
 * Debugging Steps:
 * 1. Check the error logs for detailed error information
 * 2. Verify the request body matches the expected schema
 * 3. Ensure all required fields are present
 * 4. Validate field formats (email, phone, etc.)
 * 5. Check for duplicate entries
 * 
 * Example Error Log Analysis:
 * - ValidationError: Check which fields failed validation
 * - 11000 Error Code: Look for duplicate key conflicts
 * - CastError: Check for invalid MongoDB ObjectIds
 * - JWT Errors: Verify token validity and expiration
 */ 