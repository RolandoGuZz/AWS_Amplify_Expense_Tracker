import { type ClientSchema, a, defineData } from "@aws-amplify/backend";
import {auth} from '../auth/resource';

const schema = a.schema({
  Todo: a
    .model({
      name: a.string(),
      amount: a.float(),
    })
    .authorization((allow) => [allow.authenticated()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
