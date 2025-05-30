import { Injectable } from '@nestjs/common';
import * as si from 'systeminformation';
import * as v8 from 'v8';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ConfigService } from './config.service';

@Injectable()
export class AppService {
  constructor() {}
  // getHello(): string {
  //   return 'Hello World!, This is a simple NestJS app;\n';
  // }

  async getServerStatus(): Promise<string> {
    const memoryData = await si.mem();
    const memoryUsage = process.memoryUsage();
    const obj = {
      data_dir: ConfigService.get_DATA_DIR(),
      memoryUsage: {
        memoryUsage1: `${(memoryData.used / 1024 / 1024 / 1024).toFixed(2)} GB / ${(memoryData.total / 1024 / 1024 / 1024).toFixed(2)} GB`,
        memoryUsage2: `${(v8.getHeapStatistics().heap_size_limit / 1024 / 1024).toFixed(2)} MB`,
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)} MB`,
        arrayBuffers: `${(memoryUsage.arrayBuffers / 1024 / 1024).toFixed(2)} MB`,
      },
      node_version: `${process.version}`,
      node_NODE_MODULE_VERSION: `${process.versions.modules}`,
      piemap_napi_version: `1.0`,
      env_uv_threadpool_size: process.env.UV_THREADPOOL_SIZE,
      env_node_env: process.env.NODE_ENV,
      env_node_options: process.env.NODE_OPTIONS,
    };

    return `<html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>服务器状态</title>
        <!--<meta http-equiv="refresh" content="2"> --><!-- 每2秒刷新一次 -->
        <style>
          body { font-family: Arial, sans-serif; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 8px 12px; border: 1px solid #ddd; }
          th { background-color: #f4f4f4; }
        </style>
      </head>
      <body>
        <h1>服务器状态</h1>
          <table>
                <tr><th>内存使用情况</th><td>${obj.memoryUsage.memoryUsage1}</td></tr>
                <tr><th>Node最大内存</th><td>${obj.memoryUsage.memoryUsage2}</td></tr>
                <tr><th>RSS</th><td>${obj.memoryUsage.rss}</td></tr>
                <tr><th>Heap Total</th><td>${obj.memoryUsage.heapTotal}</td></tr>
                <tr><th>Heap Used</th><td>${obj.memoryUsage.heapUsed}</td></tr>
                <tr><th>External</th><td>${obj.memoryUsage.external}</td></tr>
                <tr><th>Array Buffers</th><td>${obj.memoryUsage.arrayBuffers}</td></tr>
          <tr><th>数据目录</th><td>${obj.data_dir}</td></tr>
          <tr><th>Node版本</th><td>${obj.node_version}</td></tr>
          <tr><th>NODE_MODULE_VERSION</th><td>${obj.node_NODE_MODULE_VERSION}</td></tr>
          <tr><th>piemap-napi 版本</th><td>${obj.piemap_napi_version}</td></tr>
          <tr><th>UV_THREADPOOL_SIZE</th><td>${obj.env_uv_threadpool_size}</td></tr>
          <tr><th>NODE_ENV</th><td>${obj.env_node_env}</td></tr>
          <tr><th>NODE_OPTIONS</th><td>${obj.env_node_options}</td></tr>
        </table>
      </body>
    </html>`;
  }
}
