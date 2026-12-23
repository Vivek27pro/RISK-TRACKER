const mongoose = require('mongoose');
const dns = require('dns');

try {
    dns.setServers(['1.1.1.1', '8.8.8.8']);
} catch (dnsErr) {
    console.warn('Could not set custom DNS servers:', dnsErr.message);
}


const connectDB = async () => {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
        console.error('MongoDB Connection Error: MONGODB_URI or MONGO_URI is not set in .env');
        return null;
    }

    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        console.error('Server is still running, but database-backed routes will fail until MongoDB is reachable.');
        return null;
    }
};

module.exports = connectDB;