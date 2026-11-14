export class AwsEc2Service {
  accessKeyId;
  secretAccessKey;
  region;
  instanceId;
  constructor(accessKeyId, secretAccessKey, region = "ap-south-1", instanceId = "i-0a0da7c8f619534c4") {
    this.accessKeyId = accessKeyId || "";
    this.secretAccessKey = secretAccessKey || "";
    this.region = region;
    this.instanceId = instanceId;
  }
  isConfigured() {
    return Boolean(this.accessKeyId && this.secretAccessKey && this.instanceId);
  }
  /**
   * Starts the EC2 instance if stopped or stopping.
   */
  async startInstance() {
    if (!this.isConfigured()) {
      return { success: false, error: "AWS credentials not configured" };
    }
    try {
      const body = `Action=StartInstances&InstanceId.1=${encodeURIComponent(this.instanceId)}&Version=2016-11-15`;
      const response = await this.signedRequest(body);
      const xml = await response.text();
      if (!response.ok) {
        const errorMsg = this.extractXmlTag(xml, "Message") || `HTTP ${response.status}`;
        return { success: false, error: errorMsg };
      }
      const currentState = this.extractXmlTag(xml, "name") || "pending";
      const previousState = this.extractAllXmlTags(xml, "name")[1] || "stopped";
      return {
        success: true,
        state: currentState,
        previousState
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg };
    }
  }
  /**
   * Gets current state of the EC2 instance.
   */
  async describeInstance() {
    if (!this.isConfigured()) {
      return { success: false, isRunning: false, error: "AWS credentials not configured" };
    }
    try {
      const body = `Action=DescribeInstances&InstanceId.1=${encodeURIComponent(this.instanceId)}&Version=2016-11-15`;
      const response = await this.signedRequest(body);
      const xml = await response.text();
      if (!response.ok) {
        const errorMsg = this.extractXmlTag(xml, "Message") || `HTTP ${response.status}`;
        return { success: false, isRunning: false, error: errorMsg };
      }
      const stateName = this.extractXmlTag(xml, "name") || "unknown";
      return {
        success: true,
        state: stateName,
        isRunning: stateName.toLowerCase() === "running"
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, isRunning: false, error: msg };
    }
  }
  async signedRequest(body) {
    const host = `ec2.${this.region}.amazonaws.com`;
    const endpoint = `https://${host}/`;
    const service = "ec2";
    const now = /* @__PURE__ */ new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.substring(0, 8);
    const method = "POST";
    const canonicalUri = "/";
    const canonicalQuerystring = "";
    const canonicalHeaders = `content-type:application/x-www-form-urlencoded; charset=utf-8
host:${host}
x-amz-date:${amzDate}
`;
    const signedHeaders = "content-type;host;x-amz-date";
    const payloadHash = await this.sha256Hex(body);
    const canonicalRequest = `${method}
${canonicalUri}
${canonicalQuerystring}
${canonicalHeaders}
${signedHeaders}
${payloadHash}`;
    const algorithm = "AWS4-HMAC-SHA256";
    const credentialScope = `${dateStamp}/${this.region}/${service}/aws4_request`;
    const stringToSign = `${algorithm}
${amzDate}
${credentialScope}
${await this.sha256Hex(canonicalRequest)}`;
    const kDate = await this.hmacSha256(`AWS4${this.secretAccessKey}`, dateStamp);
    const kRegion = await this.hmacSha256(kDate, this.region);
    const kService = await this.hmacSha256(kRegion, service);
    const kSigning = await this.hmacSha256(kService, "aws4_request");
    const signatureBytes = await this.hmacSha256(kSigning, stringToSign);
    const signature = Array.from(signatureBytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    const authHeader = `${algorithm} Credential=${this.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
    return fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        "X-Amz-Date": amzDate,
        "Authorization": authHeader
      },
      body
    });
  }
  async hmacSha256(key, message) {
    const keyData = typeof key === "string" ? new TextEncoder().encode(key) : key;
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
    return new Uint8Array(signature);
  }
  async sha256Hex(message) {
    const hash2 = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(message));
    return Array.from(new Uint8Array(hash2)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  extractXmlTag(xml, tag) {
    const regex = new RegExp(`<${tag}>(.*?)</${tag}>`, "i");
    const match3 = xml.match(regex);
    return match3 ? match3[1] : null;
  }
  extractAllXmlTags(xml, tag) {
    const regex = new RegExp(`<${tag}>(.*?)</${tag}>`, "gi");
    const matches = [];
    let match3;
    while ((match3 = regex.exec(xml)) !== null) {
      matches.push(match3[1]);
    }
    return matches;
  }
};

