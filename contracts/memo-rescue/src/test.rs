use super::*;
use soroban_sdk::testutils::{
    storage::Persistent as _, Address as _, Events as _, Ledger as _, MockAuth, MockAuthInvoke,
};
use soroban_sdk::IntoVal;

fn setup(env: &Env) -> (MemoRescueClient<'_>, Address, BytesN<32>, BytesN<32>) {
    let client = MemoRescueClient::new(env, &env.register(MemoRescue, ()));
    (
        client,
        Address::generate(env),
        BytesN::from_array(env, &[7; 32]),
        BytesN::from_array(env, &[9; 32]),
    )
}

fn name(env: &Env) -> String {
    String::from_str(env, "Binance")
}

#[test]
fn files_and_reads_a_case() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_766_620_800);
    let (client, me, tx, pack) = setup(&env);

    client.file(&me, &tx, &name(&env), &pack);
    assert_eq!(env.events().all().events().len(), 1);

    let case = client.get(&tx, &me).unwrap();
    assert_eq!(case.exchange, name(&env));
    assert_eq!(case.pack_hash, pack);
    assert_eq!(case.filed_at, 1_766_620_800);
    assert!(client.get(&tx, &Address::generate(&env)).is_none());
}

#[test]
#[should_panic]
fn refuses_without_the_senders_signature() {
    let env = Env::default();
    let (client, me, tx, pack) = setup(&env);
    client.file(&me, &tx, &name(&env), &pack);
}

#[test]
fn refuses_a_signature_from_another_wallet() {
    let env = Env::default();
    let (client, me, tx, pack) = setup(&env);
    let thief = Address::generate(&env);

    let result = client
        .mock_auths(&[MockAuth {
            address: &thief,
            invoke: &MockAuthInvoke {
                contract: &client.address,
                fn_name: "file",
                args: (&me, &tx, name(&env), &pack).into_val(&env),
                sub_invokes: &[],
            },
        }])
        .try_file(&me, &tx, &name(&env), &pack);

    assert!(result.is_err());
    assert!(client.get(&tx, &me).is_none());
}

#[test]
fn filing_again_replaces_the_claim() {
    let env = Env::default();
    env.mock_all_auths();
    let (client, me, tx, pack) = setup(&env);
    let corrected = BytesN::from_array(&env, &[1; 32]);

    client.file(&me, &tx, &name(&env), &pack);
    client.file(&me, &tx, &name(&env), &corrected);

    assert_eq!(client.get(&tx, &me).unwrap().pack_hash, corrected);
}

#[test]
fn refuses_empty_and_oversized_names() {
    let env = Env::default();
    env.mock_all_auths();
    let (client, me, tx, pack) = setup(&env);
    let long = String::from_str(&env, core::str::from_utf8(&[b'a'; 65]).unwrap());

    for bad in [String::from_str(&env, ""), long] {
        assert_eq!(
            client.try_file(&me, &tx, &bad, &pack),
            Err(Ok(Error::BadExchangeName))
        );
    }
}

#[test]
fn keeps_claims_for_the_longest_time_allowed() {
    let env = Env::default();
    env.mock_all_auths();
    let (client, me, tx, pack) = setup(&env);
    client.file(&me, &tx, &name(&env), &pack);

    env.as_contract(&client.address, || {
        let ttl = env
            .storage()
            .persistent()
            .get_ttl(&Key::Case(tx.clone(), me.clone()));
        assert_eq!(ttl, env.storage().max_ttl());
    });
}
