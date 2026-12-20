// Each graph follows the handlers in backend/src. Edges describe control flow
// or data dependencies, including decisions made inside a Lambda invocation.
export const flows = {
  santa: {
    label:
      "Step Functions asks Lambda to check the group’s rules from DynamoDB. A match lets the draw continue. Otherwise Lean checks the shortage of recipients.",
    nodes: [
      ["AWSStepFunctions", "Step Functions", "Starts a draw"],
      ["AmazonDynamoDB", "DynamoDB", "Group rules"],
      ["AWSLambda", "Lambda", "Checks pairs"],
      ["AWSLambda", "Lambda", "Draws names"],
      ["/assets/tech/lean.svg", "Lean", "Checks deficit"],
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3, "Match"],
      [2, 4, "No match"],
    ],
  },
  zk: {
    label:
      "For each giver, Lambda sends a recipient ID to KMS with the group and giver as context, then writes the encrypted card to DynamoDB.",
    nodes: [
      ["AWSStepFunctions", "Step Functions", "Starts a draw"],
      ["AWSLambda", "Lambda", "Builds a card"],
      ["AWSKeyManagementService", "KMS", "Encrypts ID"],
      ["AmazonDynamoDB", "DynamoDB", "Stores card"],
    ],
    edges: [
      [0, 1],
      [1, 2, "ID and context"],
      [2, 3, "Ciphertext"],
    ],
  },
  lean: {
    label:
      "Lambda asks Verified Permissions whether the signed-in player is the giver. Only an allow decision lets Lambda decrypt the card with KMS.",
    nodes: [
      ["AWSLambda", "Lambda", "Requests card"],
      ["AmazonVerifiedPermissions", "Verified", "Permissions"],
      ["AWSKeyManagementService", "KMS", "Decrypts card"],
      ["AWSLambda", "Lambda", "Returns 403"],
    ],
    edges: [
      [0, 1],
      [1, 2, "Allow"],
      [1, 3, "Deny"],
    ],
  },
  vgd: {
    label:
      "The Node.js test gives JavaScript and Lean the same draw and compares their verdicts. Lambda uses the same Lean checker in production.",
    nodes: [
      ["/assets/tech/nodejs.svg", "Node.js", "Random draw"],
      ["/assets/tech/javascript.svg", "JavaScript", "Checker"],
      ["/assets/tech/lean.svg", "Lean", "Checker"],
      ["/assets/emoji/balance_scale_3d.webp", "Compare", "JS and Lean"],
      ["AWSLambda", "AWS Lambda", "Checks the draw"],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4, "Also runs in"],
    ],
  },
  cedar: {
    label:
      "An organiser asks for another player’s card. API Gateway validates the Cognito token. Lambda consults Verified Permissions and returns HTTP 403 without decrypting the card.",
    nodes: [
      ["AmazonCognito", "Cognito", "Issues token"],
      ["AmazonAPIGateway", "API Gateway", "Checks token"],
      ["AWSLambda", "Lambda", "Checks access"],
      ["AmazonVerifiedPermissions", "Verified", "Permissions"],
      ["AWSLambda", "Lambda", "Returns 403"],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3, "Read card"],
      [3, 4, "Deny"],
    ],
  },
};
