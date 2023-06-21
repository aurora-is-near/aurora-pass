import { getUserProfile } from "./user-profile.ts"

export const getBorealisApiToken = async (req: Request) => {
  const { data, error } = await getUserProfile(req);

  if (error) {
    throw error;
  }

  if (!data.borealis_api_token) {
    throw new Error('No Borealis API token found for user');
  }

  return data.borealis_api_token;
}
