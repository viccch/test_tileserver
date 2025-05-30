import { Controller, Post, UseInterceptors, UploadedFile, Body, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { renameSync } from 'fs';
import path from 'path';
import { ConfigService } from '../config.service';

@Controller('api')
export class UploadController {
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        // destination: (req, file, callback) => {
        //   console.log(req);
        //   console.log(req.body);
        //   const uploadPath = ConfigService.get_DATA_DIR();
        //   if (!existsSync(uploadPath)) {
        //     mkdirSync(uploadPath, { recursive: true });
        //   }
        //   console.log(uploadPath);
        //   callback(null, uploadPath);
        // },
        filename: (req, file, callback) => callback(null, file.originalname),
      }),
    }),
  )
  uploadFile(@UploadedFile() _file: Express.Multer.File, @Req() req: Request, @Body() body: unknown) {
    const filepath: string = path.join(ConfigService.get_DATA_DIR(), body['path'], _file.filename);
    renameSync(_file.path, filepath);
    return { message: 'File uploaded successfully', file: _file };
  }
}
