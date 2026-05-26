import { Controller, Post, UseInterceptors, UploadedFile, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

// Store files in /apps/api/uploads
const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
  }
});

@Controller('upload')
export class UploadController {
  
  @Post()
  @UseInterceptors(FileInterceptor('file', { storage }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Headers('x-tenant-id') tenantId: string
  ) {
    if (!file) {
      throw new HttpException('No file uploaded', HttpStatus.BAD_REQUEST);
    }
    
    // In a real S3 setup, we would upload the buffer to S3 here.
    // For local dev, we'll return a path that our API can serve statically.
    // Assuming backend runs on 3001
    const fileUrl = `http://localhost:3001/uploads/${file.filename}`;
    
    return {
      status: 'success',
      url: fileUrl,
      fileName: file.filename,
      mimetype: file.mimetype,
      size: file.size
    };
  }
}
