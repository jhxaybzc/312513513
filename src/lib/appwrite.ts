import { Client, Databases, Account, ID, Query } from 'appwrite';

const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

export const databases = new Databases(client);
export const account = new Account(client);
export { ID, Query };

export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
export const EVENTS_ID = process.env.NEXT_PUBLIC_APPWRITE_EVENTS_ID!;
export const SCORES_ID = process.env.NEXT_PUBLIC_APPWRITE_SCORES_ID!;
export const CHALLENGES_ID = process.env.NEXT_PUBLIC_APPWRITE_CHALLENGES_ID!;

export default client;
