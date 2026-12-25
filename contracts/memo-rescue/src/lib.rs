#![no_std]
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, Address, BytesN, Env,
    String,
};

/// Longest exchange name we store. Stops callers paying to park large blobs here.
const MAX_EXCHANGE_LEN: u32 = 64;

/// About 30 days, at one ledger every 5 seconds.
const RENEW_BELOW_LEDGERS: u32 = 30 * 17_280;

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Case {
    pub exchange: String,
    /// SHA-256 of the claim file. The file itself never goes on chain.
    pub pack_hash: BytesN<32>,
    pub filed_at: u64,
}

#[contracttype]
pub enum Key {
    /// (payment hash, sender)
    Case(BytesN<32>, Address),
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    BadExchangeName = 1,
}

#[contractevent]
pub struct Filed {
    #[topic]
    pub tx: BytesN<32>,
    #[topic]
    pub sender: Address,
    pub pack_hash: BytesN<32>,
}

#[contract]
pub struct MemoRescue;

#[contractimpl]
impl MemoRescue {
    /// Record a claim. Only `sender` can sign for `sender`.
    ///
    /// The contract cannot see main network payments, so it does not know that
    /// `sender` made payment `tx`. Readers must check that against Horizon.
    ///
    /// Filing again replaces the earlier claim, so a sender can correct a mistake.
    pub fn file(
        env: Env,
        sender: Address,
        tx: BytesN<32>,
        exchange: String,
        pack_hash: BytesN<32>,
    ) -> Result<(), Error> {
        sender.require_auth();
        if exchange.is_empty() || exchange.len() > MAX_EXCHANGE_LEN {
            return Err(Error::BadExchangeName);
        }

        let case = Case {
            exchange,
            pack_hash: pack_hash.clone(),
            filed_at: env.ledger().timestamp(),
        };
        let key = Key::Case(tx.clone(), sender.clone());
        let store = env.storage().persistent();
        store.set(&key, &case);

        // Exchanges can take weeks. Keep the claim, and the contract, alive as
        // long as the network allows.
        let longest = env.storage().max_ttl();
        store.extend_ttl(&key, longest, longest);
        env.storage()
            .instance()
            .extend_ttl(RENEW_BELOW_LEDGERS.min(longest), longest);

        Filed {
            tx,
            sender,
            pack_hash,
        }
        .publish(&env);
        Ok(())
    }

    /// Look a claim up by payment and sender.
    pub fn get(env: Env, tx: BytesN<32>, sender: Address) -> Option<Case> {
        env.storage().persistent().get(&Key::Case(tx, sender))
    }
}

#[cfg(test)]
mod test;
