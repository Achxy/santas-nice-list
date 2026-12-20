// Cognito pre-sign-up trigger: auto-confirm so friends can join from one link during the demo.
export const handler = async (event) => {
  event.response.autoConfirmUser = true;
  if (event.request.userAttributes?.email) event.response.autoVerifyEmail = true;
  return event;
};
