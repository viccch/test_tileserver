import { Controller, Post, Body, Res, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from 'src/config.service';

@Controller('api')
export class FileTreeController {
  @Post('files')
  async getFiles(@Body('path') dirPath: string, @Res() res: Response) {
    try {
      const absolutePath = path.join(ConfigService.get_DATA_DIR(), dirPath);
      fs.readdir(absolutePath, { withFileTypes: true }, (err, files) => {
        if (err) {
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'Could not read directory' });
        }
        const fileList = files.map((file) => ({
          name: file.name,
          path: path.join(dirPath, file.name),
          isDirectory: file.isDirectory(),
        }));
        res.status(HttpStatus.OK).json(fileList);
      });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'An error occurred' });
    }
  }
}
