import { Amplify } from 'aws-amplify';
import { getCurrentUser } from 'aws-amplify/auth';

// Paste the two values from your Cognito user pool (they are not secrets)
const USER_POOL_ID = 'ap-southeast-2_2DsUSwKYL'; // looks like ap-southeast-2_AbCdEfGhI
const APP_CLIENT_ID = '3nnb15dh0g7b8khk9fb70igs46'; // a long string of letters and numbers

export const loginConfigured = !USER_POOL_ID.startsWith('PASTE') && !APP_CLIENT_ID.startsWith('PASTE');

Amplify.configure({
  Auth: { Cognito: { userPoolId: USER_POOL_ID, userPoolClientId: APP_CLIENT_ID } },
});

// the signed-in host's email, or null if nobody is signed in
export async function currentHost(): Promise<string | null> {
  try {
    const user = await getCurrentUser();
    return user.signInDetails?.loginId ?? user.username;
  } catch {
    return null;
  }
}
