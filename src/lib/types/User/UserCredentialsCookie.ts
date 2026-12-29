export type UserCredentialsCookie = {
    id: string;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    groups: { id: string; scopes: string[] }[];
    scopes: string[];
};

export type TokensCookie = {
    access_token: string;
    refresh_token: string;
};
