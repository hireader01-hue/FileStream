export interface AppEnv {
  BOT_TOKEN: string;
  LOG_CHANNEL_ID: string;
  ORIGIN_STREAM_URL: string;
  UPDATES_CHANNEL: string;
  SPEED_REPORT_URL: string;
  EDGE_URL?: string;
  USERS_KV?: KVNamespace;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  AWS_REGION?: string;
  AWS_INSTANCE_ID?: string;
  ADMIN_IDS?: string;
}
