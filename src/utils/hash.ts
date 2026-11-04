import crypto from 'node:crypto';
import { FileId } from 'tg-file-id';

/**
 * Computes short MD5 hash matching the Go backend PackFile algorithm:
 * MD5(fileName + fileSize + mimeType + fileID)[:6]
 */
export function computeFileHash(
  fileName: string,
  fileSize: number,
  mimeType: string,
  fileIdString: string
): string {
  try {
    const decoded = FileId.fromFileId(fileIdString);
    const docId = decoded.id ? decoded.id.toString() : '0';
    const hasher = crypto.createHash('md5');
    hasher.update(fileName);
    hasher.update(fileSize.toString());
    hasher.update(mimeType);
    hasher.update(docId);
    return hasher.digest('hex').substring(0, 6);
  } catch (err) {
    // Fallback if file_id parsing fails
    const fallbackHasher = crypto.createHash('md5');
    fallbackHasher.update(fileName);
    fallbackHasher.update(fileSize.toString());
    return fallbackHasher.digest('hex').substring(0, 6);
  }
}
