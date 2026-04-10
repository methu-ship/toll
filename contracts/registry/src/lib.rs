#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Map, Symbol, Vec, log};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ServiceListing {
    pub id: u32,
    pub endpoint: Symbol,
    pub price: i128, // in stroops
    pub description: Symbol,
    pub seller: Address,
    pub active: bool,
}

#[contract]
pub struct ServiceRegistry;

#[contractimpl]
impl ServiceRegistry {
    pub fn register_service(
        env: Env,
        seller: Address,
        endpoint: Symbol,
        price: i128,
        description: Symbol,
    ) -> u32 {
        seller.require_auth();

        let mut services: Map<u32, ServiceListing> = env.storage().instance().get(&symbol_short!("services")).unwrap_or(Map::new(&env));
        let next_id: u32 = env.storage().instance().get(&symbol_short!("next_id")).unwrap_or(0);

        let listing = ServiceListing {
            id: next_id,
            endpoint,
            price,
            description,
            seller: seller.clone(),
            active: true,
        };

        services.set(next_id, listing);
        env.storage().instance().set(&symbol_short!("services"), &services);
        env.storage().instance().set(&symbol_short!("next_id"), &(next_id + 1));

        env.events().publish(
            (symbol_short!("service"), symbol_short!("reg")),
            next_id,
        );

        next_id
    }

    pub fn update_service(env: Env, id: u32, price: i128, active: bool) {
        let mut services: Map<u32, ServiceListing> = env.storage().instance().get(&symbol_short!("services")).unwrap();
        let mut listing = services.get(id).unwrap();
        
        listing.seller.require_auth();
        
        listing.price = price;
        listing.active = active;
        
        services.set(id, listing);
        env.storage().instance().set(&symbol_short!("services"), &services);
    }

    pub fn delist_service(env: Env, id: u32) {
        let mut services: Map<u32, ServiceListing> = env.storage().instance().get(&symbol_short!("services")).unwrap();
        let mut listing = services.get(id).unwrap();
        
        listing.seller.require_auth();
        
        listing.active = false;
        
        services.set(id, listing);
        env.storage().instance().set(&symbol_short!("services"), &services);
    }

    pub fn get_service(env: Env, id: u32) -> Option<ServiceListing> {
        let services: Map<u32, ServiceListing> = env.storage().instance().get(&symbol_short!("services")).unwrap_or(Map::new(&env));
        services.get(id)
    }

    pub fn list_services(env: Env) -> Vec<ServiceListing> {
        let services: Map<u32, ServiceListing> = env.storage().instance().get(&symbol_short!("services")).unwrap_or(Map::new(&env));
        let mut result = Vec::new(&env);
        for (_, listing) in services.iter() {
            if listing.active {
                result.push_back(listing);
            }
        }
        result
    }
}
