// Self-service signups must prove ownership of the address used for membership.
// Cognito sends the confirmation code via AutoVerifiedAttributes in template.yaml.
// The separate server-created judge seats use AdminCreateUser with email suppressed.
export const handler = async (event) => {
  if (event.triggerSource === "PreSignUp_SignUp") {
    event.response = { ...event.response, autoConfirmUser: false, autoVerifyEmail: false };
  }
  return event;
};
