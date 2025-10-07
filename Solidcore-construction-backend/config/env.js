/**
 * Environment configuration validation utility
 */

export function validateEnvironment() {
    const requiredEnvVars = [
        'JWT_SECRET',
        'MONGODB_URI',
        'PORT'
    ];

    const optionalEnvVars = {
        'NODE_ENV': 'development',
        'JWT_EXPIRES_IN': '1d',
        'BCRYPT_ROUNDS': '10',
        'ADMIN_USERNAME': 'admin',
        'CORS_ORIGIN': 'http://localhost:3000'
    };

    // Check required environment variables
    const missingVars = [];
    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            missingVars.push(envVar);
        }
    }

    if (missingVars.length > 0) {
        console.error('❌ Missing required environment variables:');
        missingVars.forEach(varName => {
            console.error(`   - ${varName}`);
        });
        console.error('\n💡 Please check your .env file and ensure all required variables are set.');
        process.exit(1);
    }

    // Set defaults for optional variables
    for (const [envVar, defaultValue] of Object.entries(optionalEnvVars)) {
        if (!process.env[envVar]) {
            process.env[envVar] = defaultValue;
            console.log(`ℹ️  Using default value for ${envVar}: ${defaultValue}`);
        }
    }

    console.log('✅ Environment configuration validated successfully');
    return true;
}

export function getConfig() {
    return {
        port: parseInt(process.env.PORT) || 3000,
        mongoUri: process.env.MONGODB_URI,
        jwtSecret: process.env.JWT_SECRET,
        jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
        bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
        nodeEnv: process.env.NODE_ENV || 'development',
        corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        admin: {
            username: process.env.ADMIN_USERNAME || 'admin',
            passwordHash: process.env.ADMIN_PASSWORD_HASH
        }
    };
}