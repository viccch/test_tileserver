
module.exports = {
    apps: [
        {
            name: 'app',
            script: 'dist/apps/app/main.js',
            // env: {
            // PORT: 3000,
            // DATA_DIR: 'data_dir',
            // PUBLIC_DIR: 'public',
            // },
        },
        {
            name: 'service1',
            script: 'dist/apps/service1/main.js',
            env: {
                PORT: 3001,
                // DATA_DIR: '/path/to/data2',
                // PUBLIC_DIR: '/path/to/public2',
            },
        },
        {
            name: 'service-wmts',
            script: 'dist/apps/service-wmts/main.js',
        },
        {
            name: 'service-wms',
            script: 'dist/apps/service-wms/main.js',
        },
        {
            name: 'service-wfs',
            script: 'dist/apps/service-wfs/main.js',
        },
        {
            name: 'service-mrt',
            script: 'dist/apps/service-mrt/main.js',
        },
    ],
};