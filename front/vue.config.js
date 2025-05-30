module.exports = {
  productionSourceMap: true, // 生产环境的 source map
  filenameHashing: false, // 文件名哈希
  outputDir: '../public/resources',
  transpileDependencies: [
  ],
  devServer: {
    port: 8082, // 选择任何未被占用的端口
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // 后端服务器地址
        changeOrigin: true,
        pathRewrite: {
          '^/api': '/api',
        },
      },
      '/vts': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/vts': '/vts',
        },
      },
      '/lib': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/lib': '/lib',
        },
      },
      '/viewer': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/viewer': '/viewer',
        },
      },
      '/REST': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/REST': '/REST',
        },
      },
      '/services': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/services': '/services',
        },
      },
    },
  },
};