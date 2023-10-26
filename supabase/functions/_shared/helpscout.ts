import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "./user-profile.ts"
import { jsonResponse } from "./json-response.ts"

const MAILBOX_ID = 251132;
const BASE_URL = "https://api.helpscout.net";
const CLIENT_ID = Deno.env.get("HELPSCOUT_CLIENT_ID");
const CLIENT_SECRET = Deno.env.get("HELPSCOUT_CLIENT_SECRET");
const CUSTOM_FIELD_ID_APP_VERSION = 47871;
const CUSTOM_FIELD_ID_OS_VERSION = 47872;
const CUSTOM_FIELD_ID_OS_NAME = 47873;
const CUSTOM_FIELD_ID_MODEL_NAME = 47874;

type HelpScoutCustomer = {
  email: string
  firstName?: string
  lastName?: string
};

type HelpScoutThread = {
  type: "note" | "chat" | "phone" | "reply" | "customer"
  customer: HelpScoutCustomer
  text: string
}

type HelpScoutField = {
  id: number
  value: string
}

type HelpScoutCreateConversationBody = {
  subject: string
  autoReply?: boolean
  imported?: boolean
  type: "chat" | "email" | "phone"
  assignTo?: number
  mailboxId: number
  status: "active" | "pending" | "closed"
  createdAt?: string
  customer: HelpScoutCustomer
  threads: HelpScoutThread[]
  tags?: string[]
  fields?: HelpScoutField[]
  user?: number
  closedAt?: string
};

const fetchApiToken = async () => {
  const { href } = new URL("/v2/oauth2/token", BASE_URL);
  const res = await fetch(href, {
    method: "POST",
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to get HelpScout auth tokens: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

const request = async (endpoint: string, body: Record<string, unknown>) => {
  const tokenData = await fetchApiToken();
  const { access_token } = tokenData;
  const { href } = new URL(endpoint, BASE_URL);
  const res = await fetch(href, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${access_token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const message = 'HelpScout API call failed';
    const { _embedded } = await res.json();
    const { errors } = _embedded ?? {};

    console.error(message, { href, body, errors });
    throw new Error(`${message}: ${res.status} ${res.statusText}`);
  }

  return res;
}

const createConversation = async (
  email: string,
  {
    subject,
    body,
    appVersion,
    device,
  }: {
    subject: string,
    body: string,
    appVersion: string,
    device: {
      osVersion: string,
      osName: string,
      modelName: string,
    },
  }
) => {
  const customer: HelpScoutCustomer = {
    email,
  }

  const fields: HelpScoutField[] = []

  return request('/v2/conversations', {
    subject,
    type: "email",
    mailboxId: MAILBOX_ID,
    status: "active",
    customer,
    threads: [
      {
        type: "customer",
        customer,
        text: body,
      },
    ],
    tags: ['aurora-pass'],
    fields: [
      {
        id: CUSTOM_FIELD_ID_APP_VERSION,
        value: appVersion,
      },
      {
        id: CUSTOM_FIELD_ID_OS_VERSION,
        value: device.osVersion,
      },
      {
        id: CUSTOM_FIELD_ID_OS_NAME,
        value: device.osName,
      },
      {
        id: CUSTOM_FIELD_ID_MODEL_NAME,
        value: device.modelName,
      },
    ],
  })
}

export const helpscoutApiClient = {
  createConversation,
};
