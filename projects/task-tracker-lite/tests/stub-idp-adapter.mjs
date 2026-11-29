// Test-only identity provider adapter for src/main.mjs (IDP_ADAPTER).
// Stands in for the organisation identity provider, whose product and
// protocol are deferred (DF-003). Never used outside the tests.

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  bob: { id: 'idp|bob', displayName: 'Bob', team: true },
  eve: { id: 'idp|eve', displayName: 'Eve Outsider', team: false },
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
