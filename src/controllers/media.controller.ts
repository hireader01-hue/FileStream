import { Bot, Context } from 'grammy';
import { AppEnv } from '../config/env';
import { UserService } from '../services/user.service';
import { LinkService } from '../services/link.service';
import { computeFileHash } from '../utils/hash';
import { formatBytes } from '../utils/byte-formatter';
import { getFileReadyCard } from '../ui/cards';
import { getFileActionsKeyboard } from '../ui/keyboards';

interface ExtractedMedia {
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileId: string;
}

function extractMediaFromMessage(message: NonNullable<Context['message']>): ExtractedMedia | null {
  if (message.document) {
    const doc = message.document;
    return {
      fileName: doc.file_name || 'document',
      fileSize: doc.file_size || 0,
      mimeType: doc.mime_type || 'application/octet-stream',
      fileId: doc.file_id,
    };
  }

  if (message.video) {
    const video = message.video;
    return {
      fileName: video.file_name || `video_${video.file_unique_id}.mp4`,
      fileSize: video.file_size || 0,
      mimeType: video.mime_type || 'video/mp4',
      fileId: video.file_id,
    };
  }

  if (message.audio) {
    const audio = message.audio;
    const title = audio.file_name || (audio.title ? `${audio.title}.mp3` : `audio_${audio.file_unique_id}.mp3`);
    return {
      fileName: title,
      fileSize: audio.file_size || 0,
      mimeType: audio.mime_type || 'audio/mpeg',
      fileId: audio.file_id,
    };
  }

  if (message.voice) {
    const voice = message.voice;
    return {
      fileName: `voice_${voice.file_unique_id}.ogg`,
      fileSize: voice.file_size || 0,
      mimeType: 'audio/ogg',
      fileId: voice.file_id,
    };
  }

  if (message.video_note) {
    const vn = message.video_note;
    return {
      fileName: `video_note_${vn.file_unique_id}.mp4`,
      fileSize: vn.file_size || 0,
      mimeType: 'video/mp4',
      fileId: vn.file_id,
    };
  }

  if (message.photo && Array.isArray(message.photo) && message.photo.length > 0) {
    const photo = message.photo[message.photo.length - 1];
    return {
      fileName: `photo_${photo.file_unique_id}.jpg`,
      fileSize: photo.file_size || 0,
      mimeType: 'image/jpeg',
      fileId: photo.file_id,
    };
  }

  return null;
}

export function registerMediaControllers(bot: Bot<Context>, env: AppEnv, userService: UserService): void {
  const linkService = new LinkService(env.ORIGIN_STREAM_URL, env.EDGE_URL);

  const handleMediaMessage = async (ctx: Context) => {
    if (!ctx.message || !ctx.chat) return;

    if (ctx.from) {
      await userService.handleUserVisit(
        ctx.from.id,
        ctx.from.first_name,
        ctx.from.last_name,
        ctx.from.username
      );
    }

    const media = extractMediaFromMessage(ctx.message);
    if (!media) {
      await ctx.reply('⚠️ Unsupported media format. Please send a file, video, or audio.', {
        reply_parameters: { message_id: ctx.message.message_id },
      });
      return;
    }

    try {
      // Forward the file message to the configured log storage channel
      const forwarded = await ctx.api.forwardMessage(
        env.LOG_CHANNEL_ID,
        ctx.chat.id,
        ctx.message.message_id
      );

      const channelMsgId = forwarded.message_id;
      const hash = computeFileHash(media.fileName, media.fileSize, media.mimeType, media.fileId);
      const isStreamable = media.mimeType.includes('video') || media.mimeType.includes('audio') || /\.(mp4|mkv|webm|avi|mov|flv|wmv|m4v|ts|3gp|mp3|flac|wav|m4a|aac|ogg)$/i.test(media.fileName);

      if (env.USERS_KV) {
        try {
          await env.USERS_KV.put(
            `file:${channelMsgId}`,
            JSON.stringify({
              fileName: media.fileName,
              fileSize: media.fileSize,
              mimeType: media.mimeType,
              hash,
            }),
            { expirationTtl: 86400 * 30 }
          );
        } catch (kvErr) {
          console.error('Failed to store file metadata in KV:', kvErr);
        }
      }

      const { streamUrl, downloadUrl, watchUrl, openUrl } = linkService.generateLinks(
        channelMsgId,
        hash,
        isStreamable,
        media.fileName,
        media.fileSize,
        media.mimeType
      );

      const sizeFormatted = formatBytes(media.fileSize);
      const card = getFileReadyCard(media.fileName, sizeFormatted, media.mimeType);
      const keyboard = getFileActionsKeyboard(watchUrl, downloadUrl, openUrl || streamUrl);

      await ctx.reply(card, {
        reply_parameters: { message_id: ctx.message.message_id },
        reply_markup: keyboard,
        link_preview_options: { is_disabled: true },
      });
    } catch (err: unknown) {
      console.error('Error forwarding or generating link:', err);
      const errorMessage = err instanceof Error ? err.message : 'Internal error';
      await ctx.reply(`❌ Failed to process file: ${errorMessage}`, {
        reply_parameters: { message_id: ctx.message.message_id },
      });
    }
  };

  bot.on('message:document', handleMediaMessage);
  bot.on('message:video', handleMediaMessage);
  bot.on('message:audio', handleMediaMessage);
  bot.on('message:voice', handleMediaMessage);
  bot.on('message:video_note', handleMediaMessage);
  bot.on('message:photo', handleMediaMessage);
}
