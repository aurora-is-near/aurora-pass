export const isValidUri = (uri: string) => uri.includes('@2?relay-protocol=');

export const isValidEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);
