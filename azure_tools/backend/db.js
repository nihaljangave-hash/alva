require('dotenv').config();

const knex = require('knex')({
    client: 'pg',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        user: process.env.DB_USER || 'app_central_pgsa',
        password: process.env.DB_PASSWORD || 'app_central_pgsa',
        database: process.env.DB_NAME || 'appcentraldb'
    },
    pool: { min: 2, max: 10 }
});

module.exports = knex;
