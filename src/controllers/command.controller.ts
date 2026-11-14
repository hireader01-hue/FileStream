import { Bot, Context } from 'grammy';
import { AppEnv } from '../config/env';
import { UserService } from '../services/user.service';
import { AwsEc2Service } from '../services/aws.service';
import {
  getFirstTimeStartCard,
  getReturningStartCard,
  getHelpCard,
  getAboutCard,
  getSpeedCard,
  getEngineOnlineCard,
  getEngineWakingCard,
  getEngineErrorCard,
  getBroadcastSuccessCard,
} from '../ui/cards';
import { getEngineKeyboard } from '../ui/keyboards';

export async function probeEngineOnline(env2) {
  let probeHost = "";
  if (env2.USERS_KV) {
    try {
      const stored = await env2.USERS_KV.get("tunnel:url");
      if (stored)
        probeHost = stored.replace(/\/+$/, "");
    } catch {
    }
  }
  if (!probeHost) {
    probeHost = env2.ORIGIN_STREAM_URL.replace(/\/+$/, "");
  }
  const start = Date.now();
  try {
    const resp = await fetch(probeHost + "/", {
      method: "GET",
      signal: AbortSignal.timeout(3e3)
    });
    return {
      online: resp.ok || resp.status === 200 || resp.status === 307,
      latencyMs: Date.now() - start
    };
  } catch {
    return { online: false, latencyMs: 0 };
  }
}
export function registerCommandControllers(bot, env2, userService, awsService) {
  bot.command("start", async (ctx) => {
    const user = ctx.from;
    if (!user)
      return;
    const firstName = user.first_name || "User";
    const isFirstTime = await userService.handleUserVisit(
      user.id,
      firstName,
      user.last_name,
      user.username
    );
    const messageText = isFirstTime ? getFirstTimeStartCard(firstName) : getReturningStartCard(firstName);
    await ctx.reply(messageText, {
      link_preview_options: { is_disabled: true }
    });
  });
  bot.command("wake", async (ctx) => {
    const probe = await probeEngineOnline(env2);
    if (probe.online) {
      await ctx.reply(getEngineOnlineCard(probe.latencyMs), {
        reply_markup: getEngineKeyboard(true),
        link_preview_options: { is_disabled: true }
      });
      return;
    }
    if (env2.USERS_KV) {
      const lock = await env2.USERS_KV.get("wake:lock");
      if (lock) {
        await ctx.reply(getEngineWakingCard("starting"), {
          reply_markup: getEngineKeyboard(false),
          link_preview_options: { is_disabled: true }
        });
        return;
      }
      await env2.USERS_KV.put("wake:lock", "active", { expirationTtl: 60 });
    }
    const res = await awsService.startInstance();
    if (res.success) {
      await ctx.reply(getEngineWakingCard(res.state || "starting"), {
        reply_markup: getEngineKeyboard(false),
        link_preview_options: { is_disabled: true }
      });
    } else {
      await ctx.reply(getEngineErrorCard(res.error || "Failed to trigger AWS EC2 startup"), {
        reply_markup: getEngineKeyboard(false),
        link_preview_options: { is_disabled: true }
      });
    }
  });
  bot.command("status", async (ctx) => {
    const probe = await probeEngineOnline(env2);
    if (probe.online) {
      await ctx.reply(getEngineOnlineCard(probe.latencyMs), {
        reply_markup: getEngineKeyboard(true),
        link_preview_options: { is_disabled: true }
      });
    } else {
      await ctx.reply(
        `\u26A1 TURBO ENGINE STATUS: SLEEPING \u{1F4A4}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
The VPS is currently in power-save mode.

\u{1F449} Send /wake or tap the button below to turn it on!`,
        {
          reply_markup: getEngineKeyboard(false),
          link_preview_options: { is_disabled: true }
        }
      );
    }
  });
  bot.command("help", async (ctx) => {
    await ctx.reply(getHelpCard(), {
      link_preview_options: { is_disabled: true }
    });
  });
  bot.command("about", async (ctx) => {
    await ctx.reply(getAboutCard(), {
      link_preview_options: { is_disabled: true }
    });
  });
  bot.command("broadcast", async (ctx) => {
    const adminId = env2.ADMIN_ID ? parseInt(env2.ADMIN_ID, 10) : 7437014244;
    const devId = 8267970250;
    const senderId = ctx.from?.id;
    if (senderId !== adminId && senderId !== devId) {
      await ctx.reply("\u26D4 Access Denied: This command is restricted to the bot administrator.");
      return;
    }
    const replyMsg = ctx.message?.reply_to_message;
    const directText = ctx.match?.trim();
    if (!replyMsg && !directText) {
      await ctx.reply(
        `\u{1F4E2} *Broadcast Usage:*

1\uFE0F\u20E3 *Reply to any message* (photo, video, document, text) with \`/broadcast\` to copy it to all users.
2\uFE0F\u20E3 Or send: \`/broadcast Your announcement message here\``,
        { parse_mode: "Markdown" }
      );
      return;
    }
    const statusMsg = await ctx.reply("\u23F3 Fetching registered users and starting broadcast...");
    const userIds = await userService.getAllUserIds();
    if (!userIds || userIds.length === 0) {
      await ctx.api.editMessageText(
        ctx.chat.id,
        statusMsg.message_id,
        "\u26A0\uFE0F No registered users found in database to broadcast to."
      );
      return;
    }
    let success = 0;
    let failed = 0;
    const startTime2 = Date.now();
    for (const targetId of userIds) {
      try {
        if (replyMsg) {
          await ctx.api.copyMessage(targetId, ctx.chat.id, replyMsg.message_id);
        } else if (directText) {
          await ctx.api.sendMessage(targetId, directText);
        }
        success++;
      } catch (err) {
        failed++;
      }
      await new Promise((resolve) => setTimeout(resolve, 35));
    }
    const durationSec = (Date.now() - startTime2) / 1e3;
    await ctx.api.editMessageText(
      ctx.chat.id,
      statusMsg.message_id,
      getBroadcastSuccessCard(userIds.length, success, failed, durationSec)
    );
  });
  bot.command("speed", async (ctx) => {
    await ctx.reply(getSpeedCard(), {
      link_preview_options: { is_disabled: true }
    });
  });
}

// src/controllers/media.controller.ts
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();

// src/services/link.service.ts
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();
var LinkService = class {
  constructor(originStreamUrl, edgeUrl = "https://tg-stream-edge.stream-bot.workers.dev") {
    this.originStreamUrl = originStreamUrl;
    this.edgeUrl = edgeUrl;
  }
  generateLinks(messageId, hash2, isStreamable, fileName, fileSize, mimeType) {
    const streamHost = this.originStreamUrl.replace(/\/+$/, "");
    const edgeHost = (this.edgeUrl || "https://tg-stream-edge.stream-bot.workers.dev").replace(/\/+$/, "");
    const streamUrl = `${streamHost}/stream/${messageId}?hash=${hash2}`;
    const downloadUrl = `${streamUrl}&d=true`;
    let watchUrl = null;
    let openUrl = null;
    const params = new URLSearchParams({ hash: hash2 });
    if (fileName)
      params.set("name", fileName);
    if (fileSize)
      params.set("size", fileSize.toString());
    if (mimeType)
      params.set("type", mimeType);
    openUrl = `${edgeHost}/open/${messageId}?${params.toString()}`;
    if (isStreamable) {
      watchUrl = `${edgeHost}/watch/${messageId}?${params.toString()}`;
    }
    return {
      streamUrl,
      downloadUrl,
      watchUrl,
      openUrl
    };
  }
};

// src/utils/hash.ts
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/crypto.mjs
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();

// node_modules/unenv/dist/runtime/node/crypto.mjs
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();

// node_modules/unenv/dist/runtime/node/internal/crypto/node.mjs
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();
init_utils();
var webcrypto = new Proxy(globalThis.crypto, { get(_, key) {
  if (key === "CryptoKey") {
    return globalThis.CryptoKey;
  }
  if (typeof globalThis.crypto[key] === "function") {
    return globalThis.crypto[key].bind(globalThis.crypto);
  }
  return globalThis.crypto[key];
} });
var createCipher = /* @__PURE__ */ notImplemented("crypto.createCipher");
var createDecipher = /* @__PURE__ */ notImplemented("crypto.createDecipher");
var pseudoRandomBytes = /* @__PURE__ */ notImplemented("crypto.pseudoRandomBytes");
var createCipheriv = /* @__PURE__ */ notImplemented("crypto.createCipheriv");
var createDecipheriv = /* @__PURE__ */ notImplemented("crypto.createDecipheriv");
var createECDH = /* @__PURE__ */ notImplemented("crypto.createECDH");
var createSign = /* @__PURE__ */ notImplemented("crypto.createSign");
var createVerify = /* @__PURE__ */ notImplemented("crypto.createVerify");
var diffieHellman = /* @__PURE__ */ notImplemented("crypto.diffieHellman");
var getCipherInfo = /* @__PURE__ */ notImplemented("crypto.getCipherInfo");
var privateDecrypt = /* @__PURE__ */ notImplemented("crypto.privateDecrypt");
var privateEncrypt = /* @__PURE__ */ notImplemented("crypto.privateEncrypt");
var publicDecrypt = /* @__PURE__ */ notImplemented("crypto.publicDecrypt");
var publicEncrypt = /* @__PURE__ */ notImplemented("crypto.publicEncrypt");
var sign = /* @__PURE__ */ notImplemented("crypto.sign");
var verify = /* @__PURE__ */ notImplemented("crypto.verify");
var hash = /* @__PURE__ */ notImplemented("crypto.hash");
var Cipher = /* @__PURE__ */ notImplementedClass("crypto.Cipher");
var Cipheriv = /* @__PURE__ */ notImplementedClass(
  "crypto.Cipheriv"
  // @ts-expect-error not typed yet
);
var Decipher = /* @__PURE__ */ notImplementedClass("crypto.Decipher");
var Decipheriv = /* @__PURE__ */ notImplementedClass(
  "crypto.Decipheriv"
  // @ts-expect-error not typed yet
);
var ECDH = /* @__PURE__ */ notImplementedClass("crypto.ECDH");
var Sign = /* @__PURE__ */ notImplementedClass("crypto.Sign");
var Verify = /* @__PURE__ */ notImplementedClass("crypto.Verify");

// node_modules/unenv/dist/runtime/node/internal/crypto/constants.mjs
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_process();
init_virtual_unenv_global_polyfill_cloudflare_unenv_preset_node_console();
init_performance2();
var SSL_OP_ALL = 2147485776;
var SSL_OP_ALLOW_NO_DHE_KEX = 1024;
var SSL_OP_ALLOW_UNSAFE_LEGACY_RENEGOTIATION = 262144;
var SSL_OP_CIPHER_SERVER_PREFERENCE = 4194304;
var SSL_OP_CISCO_ANYCONNECT = 32768;
var SSL_OP_COOKIE_EXCHANGE = 8192;
var SSL_OP_CRYPTOPRO_TLSEXT_BUG = 2147483648;
var SSL_OP_DONT_INSERT_EMPTY_FRAGMENTS = 2048;
var SSL_OP_LEGACY_SERVER_CONNECT = 4;
var SSL_OP_NO_COMPRESSION = 131072;
var SSL_OP_NO_ENCRYPT_THEN_MAC = 524288;
var SSL_OP_NO_QUERY_MTU = 4096;
var SSL_OP_NO_RENEGOTIATION = 1073741824;
var SSL_OP_NO_SESSION_RESUMPTION_ON_RENEGOTIATION = 65536;
var SSL_OP_NO_SSLv2 = 0;
var SSL_OP_NO_SSLv3 = 33554432;
var SSL_OP_NO_TICKET = 16384;
var SSL_OP_NO_TLSv1 = 67108864;
var SSL_OP_NO_TLSv1_1 = 268435456;
var SSL_OP_NO_TLSv1_2 = 134217728;
var SSL_OP_NO_TLSv1_3 = 536870912;
var SSL_OP_PRIORITIZE_CHACHA = 2097152;
var SSL_OP_TLS_ROLLBACK_BUG = 8388608;
var ENGINE_METHOD_RSA = 1;
var ENGINE_METHOD_DSA = 2;
var ENGINE_METHOD_DH = 4;
var ENGINE_METHOD_RAND = 8;
var ENGINE_METHOD_EC = 2048;
var ENGINE_METHOD_CIPHERS = 64;
var ENGINE_METHOD_DIGESTS = 128;
var ENGINE_METHOD_PKEY_METHS = 512;
var ENGINE_METHOD_PKEY_ASN1_METHS = 1024;
var ENGINE_METHOD_ALL = 65535;
var ENGINE_METHOD_NONE = 0;
var DH_CHECK_P_NOT_SAFE_PRIME = 2;
var DH_CHECK_P_NOT_PRIME = 1;
var DH_UNABLE_TO_CHECK_GENERATOR = 4;
var DH_NOT_SUITABLE_GENERATOR = 8;
var RSA_PKCS1_PADDING = 1;
var RSA_NO_PADDING = 3;
var RSA_PKCS1_OAEP_PADDING = 4;
var RSA_X931_PADDING = 5;
var RSA_PKCS1_PSS_PADDING = 6;
var RSA_PSS_SALTLEN_DIGEST = -1;
var RSA_PSS_SALTLEN_MAX_SIGN = -2;
var RSA_PSS_SALTLEN_AUTO = -2;
var POINT_CONVERSION_COMPRESSED = 2;
var POINT_CONVERSION_UNCOMPRESSED = 4;
var POINT_CONVERSION_HYBRID = 6;
var defaultCoreCipherList = "";
var defaultCipherList = "";
var OPENSSL_VERSION_NUMBER = 0;
var TLS1_VERSION = 0;
var TLS1_1_VERSION = 0;
var TLS1_2_VERSION = 0;
var TLS1_3_VERSION = 0;

// node_modules/unenv/dist/runtime/node/crypto.mjs
var constants = {
  OPENSSL_VERSION_NUMBER,
  SSL_OP_ALL,
  SSL_OP_ALLOW_NO_DHE_KEX,
  SSL_OP_ALLOW_UNSAFE_LEGACY_RENEGOTIATION,
  SSL_OP_CIPHER_SERVER_PREFERENCE,
  SSL_OP_CISCO_ANYCONNECT,
  SSL_OP_COOKIE_EXCHANGE,
  SSL_OP_CRYPTOPRO_TLSEXT_BUG,
  SSL_OP_DONT_INSERT_EMPTY_FRAGMENTS,
  SSL_OP_LEGACY_SERVER_CONNECT,
  SSL_OP_NO_COMPRESSION,
  SSL_OP_NO_ENCRYPT_THEN_MAC,
  SSL_OP_NO_QUERY_MTU,
  SSL_OP_NO_RENEGOTIATION,
  SSL_OP_NO_SESSION_RESUMPTION_ON_RENEGOTIATION,
  SSL_OP_NO_SSLv2,
  SSL_OP_NO_SSLv3,
  SSL_OP_NO_TICKET,
  SSL_OP_NO_TLSv1,
  SSL_OP_NO_TLSv1_1,
  SSL_OP_NO_TLSv1_2,
  SSL_OP_NO_TLSv1_3,
  SSL_OP_PRIORITIZE_CHACHA,
  SSL_OP_TLS_ROLLBACK_BUG,
  ENGINE_METHOD_RSA,
  ENGINE_METHOD_DSA,
  ENGINE_METHOD_DH,
  ENGINE_METHOD_RAND,
  ENGINE_METHOD_EC,
  ENGINE_METHOD_CIPHERS,
  ENGINE_METHOD_DIGESTS,
  ENGINE_METHOD_PKEY_METHS,
  ENGINE_METHOD_PKEY_ASN1_METHS,
  ENGINE_METHOD_ALL,
  ENGINE_METHOD_NONE,
  DH_CHECK_P_NOT_SAFE_PRIME,
  DH_CHECK_P_NOT_PRIME,
  DH_UNABLE_TO_CHECK_GENERATOR,
  DH_NOT_SUITABLE_GENERATOR,
  RSA_PKCS1_PADDING,
  RSA_NO_PADDING,
  RSA_PKCS1_OAEP_PADDING,
  RSA_X931_PADDING,
  RSA_PKCS1_PSS_PADDING,
  RSA_PSS_SALTLEN_DIGEST,
  RSA_PSS_SALTLEN_MAX_SIGN,
  RSA_PSS_SALTLEN_AUTO,
  defaultCoreCipherList,
  TLS1_VERSION,
  TLS1_1_VERSION,
  TLS1_2_VERSION,
  TLS1_3_VERSION,
  POINT_CONVERSION_COMPRESSED,
  POINT_CONVERSION_UNCOMPRESSED,
  POINT_CONVERSION_HYBRID,
  defaultCipherList
};

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/crypto.mjs
var workerdCrypto = process.getBuiltinModule("node:crypto");
var {
  Certificate,
  DiffieHellman,
  DiffieHellmanGroup,
  Hash,
  Hmac,
  KeyObject,
  X509Certificate,
  checkPrime,
  checkPrimeSync,
  createDiffieHellman,
  createDiffieHellmanGroup,
  createHash,
  createHmac,
  createPrivateKey,
  createPublicKey,
  createSecretKey,
  generateKey,
  generateKeyPair,
  generateKeyPairSync,
  generateKeySync,
  generatePrime,
  generatePrimeSync,
  getCiphers,
  getCurves,
  getDiffieHellman,
  getFips,
  getHashes,
  hkdf,
  hkdfSync,
  pbkdf2,
  pbkdf2Sync,
  randomBytes,
  randomFill,
  randomFillSync,
  randomInt,
  randomUUID,
  scrypt,
  scryptSync,
  secureHeapUsed,
  setEngine,
  setFips,
  subtle,
  timingSafeEqual
} = workerdCrypto;
var getRandomValues = workerdCrypto.getRandomValues.bind(
  workerdCrypto.webcrypto
);
var webcrypto2 = {
  // @ts-expect-error unenv has unknown type
  CryptoKey: webcrypto.CryptoKey,
  getRandomValues,
  randomUUID,
  subtle
};
var fips = workerdCrypto.fips;
var crypto_default = {
  /**
   * manually unroll unenv-polyfilled-symbols to make it tree-shakeable
   */
  Certificate,
  Cipher,
  Cipheriv,
  Decipher,
  Decipheriv,
  ECDH,
  Sign,
  Verify,
  X509Certificate,
  // @ts-expect-error @types/node is out of date - this is a bug in typings
  constants,
  // @ts-expect-error unenv has unknown type
  createCipheriv,
  // @ts-expect-error unenv has unknown type
  createDecipheriv,
  // @ts-expect-error unenv has unknown type
  createECDH,
  // @ts-expect-error unenv has unknown type
  createSign,
  // @ts-expect-error unenv has unknown type
  createVerify,
  // @ts-expect-error unenv has unknown type
  diffieHellman,
  // @ts-expect-error unenv has unknown type
  getCipherInfo,
  // @ts-expect-error unenv has unknown type
  hash,
  // @ts-expect-error unenv has unknown type
  privateDecrypt,
  // @ts-expect-error unenv has unknown type
  privateEncrypt,
  // @ts-expect-error unenv has unknown type
  publicDecrypt,
  // @ts-expect-error unenv has unknown type
  publicEncrypt,
  scrypt,
  scryptSync,
  // @ts-expect-error unenv has unknown type
  sign,
  // @ts-expect-error unenv has unknown type
  verify,
  // default-only export from unenv
  // @ts-expect-error unenv has unknown type
  createCipher,
  // @ts-expect-error unenv has unknown type
  createDecipher,
  // @ts-expect-error unenv has unknown type
  pseudoRandomBytes,
  /**
   * manually unroll workerd-polyfilled-symbols to make it tree-shakeable
   */
  DiffieHellman,
  DiffieHellmanGroup,
  Hash,
  Hmac,
  KeyObject,
  checkPrime,
  checkPrimeSync,
  createDiffieHellman,
  createDiffieHellmanGroup,
  createHash,
  createHmac,
  createPrivateKey,
  createPublicKey,
  createSecretKey,
  generateKey,
  generateKeyPair,
  generateKeyPairSync,
  generateKeySync,
  generatePrime,
  generatePrimeSync,
  getCiphers,
  getCurves,
  getDiffieHellman,
  getFips,
  getHashes,
  getRandomValues,
  hkdf,
  hkdfSync,
  pbkdf2,
  pbkdf2Sync,
  randomBytes,
  randomFill,
  randomFillSync,
  randomInt,
  randomUUID,
  secureHeapUsed,
  setEngine,
  setFips,
  subtle,
  timingSafeEqual,
  // default-only export from workerd
  fips,
  // special-cased deep merged symbols
  webcrypto: webcrypto2
};

// src/utils/hash.ts
var import_tg_file_id = __toESM(require_dist(), 1);
function computeFileHash(fileName, fileSize, mimeType, fileIdString) {
  try {
    const decoded = import_tg_file_id.FileId.fromFileId(fileIdString);
    const docId = decoded.id ? decoded.id.toString() : "0";
    const hasher = crypto_default.createHash("md5");
    hasher.update(fileName);
    hasher.update(fileSize.toString());
    hasher.update(mimeType);
    hasher.update(docId);
    return hasher.digest("hex").substring(0, 6);
  } catch (err) {
    const fallbackHasher = crypto_default.createHash("md5");
    fallbackHasher.update(fileName);
    fallbackHasher.update(fileSize.toString());
    return fallbackHasher.digest("hex").substring(0, 6);
  }
}
