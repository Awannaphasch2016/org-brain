// Test-only organisation identity provider adapter for the system tests,
// loaded by src/main.mjs through IDP_ADAPTER. The real provider and protocol
// are deferred (DF-003, G-103). Each sign-in code maps to one identity;
// `team: true` marks an internal team identity.

const identities = {
  ada: { id: 'org|ada', displayName: 'Ada', team: true },
  bob: { id: 'org|bob', displayName: 'Bob', team: true },
  cat: { id: 'org|cat', displayName: 'Cat', team: true },
  dan: { id: 'org|dan', displayName: 'Dan', team: true },
  outsider: { id: 'ext|olive', displayName: 'Olive Outsider', team: false },
};

export function createIdentityProvider() {
  return {
    authorizationUrl({ state, redirectUri }) {
      const u = new URL('https://idp.example.test/authorize');
      u.searchParams.set('state', state);
      u.searchParams.set('redirect_uri', redirectUri);
      return u.href;
    },
    async authenticate({ query }) {
      return identities[query.code] ?? null;
    },
  };
}

export function isTeamIdentity(identity) {
  return identity.team === true;
}
