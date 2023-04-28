type BaseJwtToken = {
  nbf: number;
  exp: number;
  iss: string;
  aud: string;
  sub: string;
  idp: string;
  amr: string[];
  vanity_id: string;
  auth_time: number;
};

export type DecodedAccessToken = BaseJwtToken & {
  client_id: string;
  scope: string[];
};

export type DecodedIdToken = BaseJwtToken & {
  email: string;
  jti: string;
  at_hash: string;
  iat: string;
};

export type JwtTokenSet = {
  id_token: string;
  access_token: string;
  refresh_token?: string | null;
};
