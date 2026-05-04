#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Vec,
};

// ── Types ─────────────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug)]
pub struct ContractEntry {
    pub name: String,
    pub version: String,
    pub contract_id: String,
    pub owner: Address,
    pub description: String,
    /// JSON string of the contract ABI (interface)
    pub abi: String,
    /// Source code repository URL
    pub source_url: String,
    pub verified: bool,
    pub published_ledger: u32,
}

#[contracttype]
pub enum DataKey {
    /// Maps name+version -> ContractEntry
    Entry(String, String),
    /// Maps name -> list of published versions
    Versions(String),
    /// Total count of published contracts
    Count,
}

// ── Contract ──────────────────────────────────────────────────────────────────

#[contract]
pub struct RegistryContract;

#[contractimpl]
impl RegistryContract {
    /// Publish a new contract to the registry.
    /// name + version must be unique.
    pub fn publish(
        env: Env,
        owner: Address,
        name: String,
        version: String,
        contract_id: String,
        description: String,
        abi: String,
        source_url: String,
    ) {
        owner.require_auth();

        let key = DataKey::Entry(name.clone(), version.clone());
        if env.storage().persistent().has(&key) {
            panic!("version already published");
        }

        let entry = ContractEntry {
            name: name.clone(),
            version: version.clone(),
            contract_id,
            owner,
            description,
            abi,
            source_url,
            verified: false, // verification requires admin — see verify()
            published_ledger: env.ledger().sequence(),
        };

        env.storage().persistent().set(&key, &entry);

        // append version to name's version list
        let versions_key = DataKey::Versions(name.clone());
        let mut versions: Vec<String> = env
            .storage()
            .persistent()
            .get(&versions_key)
            .unwrap_or(Vec::new(&env));
        versions.push_back(version);
        env.storage().persistent().set(&versions_key, &versions);

        // increment count
        let count: u32 = env
            .storage()
            .instance()
            .get(&symbol_short!("count"))
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&symbol_short!("count"), &(count + 1));
    }

    /// Get a specific contract entry by name and version.
    pub fn get(env: Env, name: String, version: String) -> ContractEntry {
        env.storage()
            .persistent()
            .get(&DataKey::Entry(name, version))
            .expect("contract not found")
    }

    /// Get all published versions for a contract name.
    pub fn get_versions(env: Env, name: String) -> Vec<String> {
        env.storage()
            .persistent()
            .get(&DataKey::Versions(name))
            .unwrap_or(Vec::new(&env))
    }

    /// Total number of published contracts.
    pub fn count(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&symbol_short!("count"))
            .unwrap_or(0)
    }

    /// Mark a contract as verified. Admin only.
    /// TODO: replace hardcoded admin with a proper admin storage key set at init
    pub fn verify(env: Env, admin: Address, name: String, version: String) {
        admin.require_auth();
        // TODO: check admin against stored admin address
        let key = DataKey::Entry(name, version);
        let mut entry: ContractEntry = env
            .storage()
            .persistent()
            .get(&key)
            .expect("contract not found");
        entry.verified = true;
        env.storage().persistent().set(&key, &entry);
    }

    /// Transfer ownership of a published contract to a new address.
    /// TODO: implement — currently unimplemented
    pub fn transfer_ownership(
        _env: Env,
        _current_owner: Address,
        _name: String,
        _version: String,
        _new_owner: Address,
    ) {
        panic!("not implemented");
    }

    /// Unpublish / yank a version. Owner only.
    /// TODO: implement — currently unimplemented
    pub fn yank(_env: Env, _owner: Address, _name: String, _version: String) {
        panic!("not implemented");
    }

    // TODO: search(env, query) -> Vec<ContractEntry>  — on-chain search not feasible,
    //       implement off-chain in the indexer instead
    // TODO: get_by_owner(env, owner) -> Vec<ContractEntry>
    // TODO: add tags/categories to ContractEntry and filter by tag
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    fn setup() -> (Env, RegistryContractClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let id = env.register_contract(None, RegistryContract);
        let client = RegistryContractClient::new(&env, &id);
        (env, client)
    }

    fn str(env: &Env, s: &str) -> String {
        String::from_str(env, s)
    }

    #[test]
    fn test_publish_and_get() {
        let (env, client) = setup();
        let owner = Address::generate(&env);

        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "1.0.0"),
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "A simple token contract"),
            &str(&env, r#"{"functions":["transfer","balance"]}"#),
            &str(&env, "https://github.com/example/my-token"),
        );

        let entry = client.get(&str(&env, "my-token"), &str(&env, "1.0.0"));
        assert_eq!(entry.name, str(&env, "my-token"));
        assert_eq!(entry.verified, false);
        assert_eq!(client.count(), 1);
    }

    #[test]
    fn test_multiple_versions() {
        let (env, client) = setup();
        let owner = Address::generate(&env);

        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "1.0.0"),
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "v1"),
            &str(&env, "{}"),
            &str(&env, "https://github.com/example/my-token"),
        );
        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "2.0.0"),
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "v2"),
            &str(&env, "{}"),
            &str(&env, "https://github.com/example/my-token"),
        );

        let versions = client.get_versions(&str(&env, "my-token"));
        assert_eq!(versions.len(), 2);
        assert_eq!(client.count(), 2);
    }

    #[test]
    #[should_panic(expected = "version already published")]
    fn test_duplicate_publish_rejected() {
        let (env, client) = setup();
        let owner = Address::generate(&env);

        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "1.0.0"),
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "desc"),
            &str(&env, "{}"),
            &str(&env, "https://github.com/example"),
        );
        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "1.0.0"), // duplicate
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "desc"),
            &str(&env, "{}"),
            &str(&env, "https://github.com/example"),
        );
    }

    #[test]
    fn test_verify() {
        let (env, client) = setup();
        let owner = Address::generate(&env);
        let admin = Address::generate(&env);

        client.publish(
            &owner,
            &str(&env, "my-token"),
            &str(&env, "1.0.0"),
            &str(&env, "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4"),
            &str(&env, "desc"),
            &str(&env, "{}"),
            &str(&env, "https://github.com/example"),
        );

        client.verify(&admin, &str(&env, "my-token"), &str(&env, "1.0.0"));
        let entry = client.get(&str(&env, "my-token"), &str(&env, "1.0.0"));
        assert_eq!(entry.verified, true);
    }
}
