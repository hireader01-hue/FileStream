export interface StreamLinks {
  streamUrl: string;
  downloadUrl: string;
  watchUrl: string | null;
  openUrl: string;
}

export class LinkService {
  constructor(
    private originStreamUrl: string,
    private edgeUrl: string = 'https://tg-stream-edge.stream-bot.workers.dev'
  ) {}

  generateLinks(
    messageId: number,
    hash: string,
    isStreamable: boolean,
    fileName?: string,
    fileSize?: number,
    mimeType?: string
  ): StreamLinks {
    const streamHost = this.originStreamUrl.replace(/\/+$/, '');
    const edgeHost = (this.edgeUrl || 'https://tg-stream-edge.stream-bot.workers.dev').replace(/\/+$/, '');

    const streamUrl = `${streamHost}/stream/${messageId}?hash=${hash}`;
    const downloadUrl = `${streamUrl}&d=true`;

    const params = new URLSearchParams({ hash });
    if (fileName) params.set('name', fileName);
    if (fileSize) params.set('size', fileSize.toString());
    if (mimeType) params.set('type', mimeType);

    const openUrl = `${edgeHost}/open/${messageId}?${params.toString()}`;
    let watchUrl: string | null = null;
    if (isStreamable) {
      watchUrl = `${edgeHost}/watch/${messageId}?${params.toString()}`;
    }

    return {
      streamUrl,
      downloadUrl,
      watchUrl,
      openUrl,
    };
  }
}
