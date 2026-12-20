import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { KMSClient, EncryptCommand, DecryptCommand } from "@aws-sdk/client-kms";
import { VerifiedPermissionsClient, IsAuthorizedCommand } from "@aws-sdk/client-verifiedpermissions";

export const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const kms = new KMSClient({});
const avp = new VerifiedPermissionsClient({});
export const TABLE = process.env.TABLE;

export async function getGroup(id) {
  const r = await ddb.send(new QueryCommand({ TableName: TABLE, ConsistentRead: true, KeyConditionExpression: "pk = :p", ExpressionAttributeValues: { ":p": `GROUP#${id}` } }));
  const items = r.Items ?? [];
  const meta = items.find((i) => i.sk === "META");
  if (!meta) return null;
  const members = items.filter((i) => i.sk.startsWith("MEMBER#")).sort((a, b) => a.idx - b.idx);
  const assignments = items.filter((i) => i.sk.startsWith("ASSIGN#"));
  return { meta, members, assignments };
}

export const put = (Item) => ddb.send(new PutCommand({ TableName: TABLE, Item }));
export const update = (params) => ddb.send(new UpdateCommand({ TableName: TABLE, ...params }));
export async function batchPut(items) {
  for (let i = 0; i < items.length; i += 25) {
    let pending = items.slice(i, i + 25).map(Item => ({ PutRequest: { Item } }));
    for (let attempt = 0; pending.length; attempt++) {
      if (attempt === 6) throw Error("GroupWriteIncomplete");
      if (attempt) await new Promise(resolve => setTimeout(resolve, 20 * 2 ** attempt));
      const result = await ddb.send(new BatchWriteCommand({ RequestItems: { [TABLE]: pending } }));
      pending = result.UnprocessedItems?.[TABLE] ?? [];
    }
  }
}

export async function seal(plaintext, context) {
  const r = await kms.send(new EncryptCommand({ KeyId: process.env.KEY_ID, Plaintext: Buffer.from(JSON.stringify(plaintext)), EncryptionContext: context }));
  return Buffer.from(r.CiphertextBlob).toString("base64");
}
export async function unseal(b64, context) {
  const r = await kms.send(new DecryptCommand({ CiphertextBlob: Buffer.from(b64, "base64"), EncryptionContext: context }));
  return JSON.parse(Buffer.from(r.Plaintext).toString());
}

const NAMES = Object.fromEntries((process.env.POLICY_NAMES ?? "").split(",").filter(Boolean).map((kv) => kv.split("=")));
const U = (email) => ({ entityType: "Santa::User", entityId: email });
/** Ask Amazon Verified Permissions (Cedar) for a decision. */
export async function authorize(email, action, resource, group) {
  const g = { entityType: "Santa::Group", entityId: group.meta.id };
  const entityList = [
    { identifier: g, attributes: {
      organizer: { entityIdentifier: U(group.meta.organizer) },
      members: { set: group.members.map((m) => ({ entityIdentifier: U(m.email) })) } } },
  ];
  let res = g;
  if (resource.type === "Assignment") {
    res = { entityType: "Santa::Assignment", entityId: `${group.meta.id}/${resource.giverIdx}` };
    entityList.push({ identifier: res, attributes: {
      giver: { entityIdentifier: U(group.members[resource.giverIdx].email) },
      group: { entityIdentifier: g } } });
  }
  const r = await avp.send(new IsAuthorizedCommand({
    policyStoreId: process.env.POLICY_STORE_ID,
    principal: U(email),
    action: { actionType: "Santa::Action", actionId: action },
    resource: res,
    entities: { entityList },
  }));
  return { decision: r.decision, policies: (r.determiningPolicies ?? []).map((p) => NAMES[p.policyId] ?? p.policyId), errors: r.errors };
}

export const json = (statusCode, body) => ({ statusCode, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
