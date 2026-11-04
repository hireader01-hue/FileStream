export interface BotUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_bot: boolean;
}

export interface StreamFileInfo {
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileId: string;
}
