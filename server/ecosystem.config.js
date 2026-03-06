module.exports = {
    apps: [
        {
            name: 'dylan-biotech-server',
            script: './dist/server.js',
            instances: 'max', // Utilize all available CPU cores
            exec_mode: 'cluster', // Enable load balancing
            autorestart: true,
            watch: false,
            max_memory_restart: '1G',
            env: {
                NODE_ENV: 'development',
            },
            env_production: {
                NODE_ENV: 'production',
            }
        }
    ]
};
