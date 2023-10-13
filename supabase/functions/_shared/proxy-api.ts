import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { getUserProfile } from "../_shared/user-profile.ts"
import { jsonResponse } from "../_shared/json-response.ts"

type ProxyApiBody = Record<string, string | number>[];

type ProxyApiObject = {
  key: string;
  Data: {
    NumberVar?: {
      template: string;
      time_meta: {
        creation_time: string;
        last_write: string;
        last_touch: string;
      },
      value: string;
      last_reset: string;
    }
  }
}

const BASE_URL = 'https://aclproxy.aurora.dev';

const request = async (endpoint: string, body: ProxyApiBody) => {
  const { href } = new URL(endpoint, BASE_URL);

  const res = await fetch(href, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${Deno.env.get('PROXY_API_TOKEN')}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Borealis API call failed: ${res.status} ${res.statusText}`)
  }

  return res;
}

export const proxyApiClient = {
  view: (body: ProxyApiBody) => request('/aclproxy/v1/view', body),
  update: (body: ProxyApiBody) => request('/aclproxy/v1/update', body),
};

export const getNumberVar = (object: ProxyApiObject) => object.Data.NumberVar


export const getNumberValue = (object: ProxyApiObject) => Number(
  getNumberVar(object)?.value
);
