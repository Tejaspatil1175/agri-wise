// Import the Express app from app.js
import app from './app.js';
// Import dotenv config for environment variables
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Set port - use environment variable PORT or default to 5008
const PORT = process.env.PORT || 5008;

// Start the Express server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    // Log routes for debugging
    console.log('Registered Routes:');
    app._router.stack.forEach(r => {
        if (r.route && r.route.path) {
            console.log(`Route: ${r.route.path}`);
        } else if (r.name === 'router') {
            console.log(`Middleware: ${r.regexp}`);
        }
    });
});
